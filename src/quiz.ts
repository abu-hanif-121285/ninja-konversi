import { type World, worlds } from './math'
import { makeResult, playerKey, type Attempt, type Player, type Result, type Run } from './model'

export interface Round {
  index: number
  lives: number
  energy: number
  shield: boolean
  attempts: Attempt[]
  feedback: Attempt | null
  result: Result | null
}
export const firstRound: Round = {
  index: 0,
  lives: 3,
  energy: 0,
  shield: false,
  attempts: [],
  feedback: null,
  result: null,
}

export interface Checkpoint {
  run: Run
  round: Round
  deadline: number
}
const checkpointKey = (p: Player) => `${playerKey}:round:${p.id}`

// Keep the absolute deadline so refreshing cannot reset a timed question.
export function readCheckpoint(p: Player): Checkpoint | null {
  try {
    const saved: Checkpoint | null = JSON.parse(localStorage.getItem(checkpointKey(p)) || 'null')
    if (!saved || saved.round.result || !saved.run.questions[saved.round.index] || !saved.round.attempts.length)
      return null
    if (p.history.some((h) => h.id === saved.run.id)) return null
    return saved
  } catch {
    return null
  }
}
export function saveCheckpoint(p: Player, state: Checkpoint | null) {
  try {
    if (!state || state.round.result) localStorage.removeItem(checkpointKey(p))
    else if (state.round.attempts.length) localStorage.setItem(checkpointKey(p), JSON.stringify(state))
  } catch {
    /* The session still works when the browser blocks local storage. */
  }
}

export const canRetry = (run: Run) => ['boss', 'battle', 'adventure'].includes(run.config.mode)

export function respond(run: Run, round: Round, player: Player, given: number | null, remaining: number): Round {
  if (round.feedback) return round
  const q = run.questions[round.index]
  const battle = run.config.mode === 'battle'
  const time = run.config.mode === 'time'
  const right = given === q.answer
  const points = right ? 100 + (time ? Math.floor(remaining) * 2 : 0) : 0
  const feedback = { q, given, right, points }
  const lives = round.lives - (battle && !right && !round.shield ? 1 : 0)
  const energy = Math.min(3, round.energy + (right ? 1 : 0))
  const attempts = [...round.attempts, feedback]
  const done = !lives || (round.index === run.questions.length - 1 && (right || !canRetry(run)))
  const result = done ? makeResult(run, attempts, player) : null
  return { ...round, attempts, lives, energy, shield: right && round.shield, feedback, result }
}

export function nextRound(run: Run, round: Round): Round {
  const retry = !round.feedback?.right && canRetry(run)
  return { ...round, index: round.index + (retry ? 0 : 1), feedback: null }
}

type Target =
  'bridge' | 'stone' | 'supply' | 'gate' | 'water' | 'star' | 'shadow' | 'fox' | `boss-${0 | 1 | 2 | 3}`
export interface SceneCommand {
  theme: World | 3
  target: Target
  label: string
  index: number
  hp: number
  max: number
  hit: boolean | null
  protected: boolean
}

export function sceneFor(run: Run, round: Round): SceneCommand {
  const { mode, world = 0, level } = run.config
  const { index, feedback } = round
  const data: SceneCommand = {
    theme: run.questions[index].world,
    index,
    target: 'star',
    label: 'Bintang Latihan',
    hp: 0,
    max: 0,
    hit: feedback?.right ?? null,
    protected: round.shield,
  }
  const landed = feedback?.right ? 1 : 0
  if (mode === 'boss')
    return { ...data, theme: 3, target: 'boss-3', label: 'Raja Kegelapan', hp: 15 - index - landed, max: 15 }
  if (mode === 'time') return { ...data, label: 'Ninja Kilat' }
  if (mode !== 'battle' && mode !== 'adventure') return data
  if ((mode === 'battle' && index >= 5) || (mode === 'adventure' && level === 10)) {
    return {
      ...data,
      target: `boss-${world}`,
      label: worlds[world].boss,
      hp: run.questions.length - index - landed,
      max: 3,
    }
  }
  if (mode === 'adventure' && !index) {
    if (world === 0 && level === 1) return { ...data, target: 'bridge', label: 'Jembatan Bambu' }
    if (world === 1 && level === 1) return { ...data, target: 'stone', label: 'Batu Penjaga' }
    if (world === 1 && level === 2) return { ...data, target: 'supply', label: 'Persediaan' }
    if (world === 1 && level === 3) return { ...data, target: 'gate', label: 'Gerbang Gunung' }
    if (world === 2 && level === 1) return { ...data, target: 'water', label: 'Tangki Air' }
  }
  const fox = ((level || 0) + index) % 2 === 1
  return {
    ...data,
    target: fox ? 'fox' : 'shadow',
    label: fox ? 'Rubah Penjaga' : 'Ninja Bayangan',
    hp: 1 - landed,
    max: 1,
  }
}
