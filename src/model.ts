import {
  missions,
  onsSkills,
  pick,
  randomQuestion,
  shuffle,
  worlds,
  type Difficulty,
  type Question,
  type Tier,
  type World,
} from './math'

export const art = (name: string) => `./art/${name}.webp`
export const heroArt = (p: Pick<Player, 'hero' | 'outfit'>, fighter = false) =>
  (fighter ? `fighter-${p.hero}` : p.hero ? 'kira' : 'ninja') + (p.outfit ? `-${p.outfit}` : '')
export const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
export const playerKey = 'ninja-math-adventure:v1'

export type Mode = 'training' | 'adventure' | 'battle' | 'time' | 'boss' | 'custom'
export interface Config {
  mode: Mode
  world?: World
  level?: number
  seconds?: number
  focus?: 'ons'
}
export interface Run {
  id: string
  config: Config
  questions: Question[]
  title: string
}
export interface Attempt {
  q: Question
  given: number | null
  right: boolean
  points: number
}
export interface Result {
  id: string
  config: Config
  title: string
  at: number
  attempts: Attempt[]
  count: number
  win: boolean
  quit: boolean
  score: number
  xp: number
  coins: number
  stars: number
  badges: number[]
}
export interface Counts {
  right: number
  wrong: number
}
export interface Player {
  id: string
  name: string
  hero: 0 | 1
  outfit: number
  outfits: number[]
  weapon: number
  weapons: number[]
  coins: number
  xp: number
  stars: number
  missions: Record<string, number>
  bosses: World[]
  finalWins: number
  onsSkills: string[]
  stats: Counts[]
  recent: string[]
  history: Result[]
  mistakes: { question: string; answer: string; count: number }[]
  best: number
}
export interface Store {
  players: Player[]
  active: string
  difficulty: Difficulty
  custom: Question[]
  music: boolean
  effects: boolean
  motion: boolean
}

export function newPlayer(name: string, id = makeId()): Player {
  return {
    id,
    name,
    hero: 0,
    outfit: 0,
    outfits: [0],
    weapon: 0,
    weapons: [0],
    coins: 250,
    xp: 40,
    stars: 0,
    missions: {},
    bosses: [],
    finalWins: 0,
    onsSkills: [],
    recent: [],
    history: [],
    mistakes: [],
    best: 0,
    stats: Array.from({ length: 4 }, () => ({ right: 0, wrong: 0 })),
  }
}

export function readStore(): Store {
  try {
    const data = JSON.parse(localStorage.getItem(playerKey) || 'null') as Store | null
    if (data?.players.some((p) => p.id === data.active)) return data
  } catch {
    /* Private browsing can disable local storage. */
  }
  return {
    active: 'guest',
    players: [newPlayer('Ninja Cerdas', 'guest')],
    difficulty: 'auto',
    custom: [],
    music: true,
    effects: true,
    motion: true,
  }
}

export const outfits = [
  { name: 'Api Merah', cost: 0 },
  { name: 'Badai Biru', cost: 200 },
  { name: 'Bayangan Ungu', cost: 400 },
  { name: 'Cahaya Emas', cost: 750 },
]
export const weapons = [
  { name: 'Shuriken Baja', cost: 0, art: 'shuriken' },
  { name: 'Katana Kembar', cost: 200, art: 'swords' },
  { name: 'Bintang Surya', cost: 500, art: 'star' },
]
export const badges = [
  {
    name: 'Ninja Pemula',
    text: 'Mulai petualangan di Desa Matematika.',
    icon: 'fighter-0',
    test: (_p: Player) => true,
  },
  {
    name: 'Ninja Cerdas',
    text: 'Jawab 10 soal dengan benar.',
    icon: 'book',
    test: (p: Player) => totalStats(p).right >= 10,
  },
  {
    name: 'Ninja Ahli Jarak',
    text: 'Selesaikan 10 misi di Hutan Jarak.',
    icon: 'island-0',
    test: (p: Player) => cleared(p, 0) === 10,
  },
  {
    name: 'Master Berat',
    text: 'Selesaikan 10 misi di Pegunungan Berat.',
    icon: 'island-1',
    test: (p: Player) => cleared(p, 1) === 10,
  },
  {
    name: 'Master Ons',
    text: 'Kuasai 4 arah konversi ons di latihan khusus atau pertarungan.',
    icon: 'coin',
    test: (p: Player) => p.onsSkills.length === 4,
  },
  {
    name: 'Master Volume',
    text: 'Selesaikan 10 misi di Lembah Volume.',
    icon: 'island-2',
    test: (p: Player) => cleared(p, 2) === 10,
  },
  {
    name: 'Ksatria Ninja',
    text: 'Kalahkan tiga bos wilayah di arena pertarungan.',
    icon: 'swords',
    test: (p: Player) => p.bosses.length === 3,
  },
  {
    name: 'Ninja Kilat',
    text: 'Raih 1.000 poin di Tantangan Waktu.',
    icon: 'clock',
    test: (p: Player) => p.best >= 1000,
  },
  {
    name: 'Legenda Matematika',
    text: 'Kalahkan Raja Kegelapan Matematika.',
    icon: 'cup',
    test: (p: Player) => p.finalWins > 0,
  },
]
export const titleOf = (p: Player) => badges.reduce((title, b) => (b.test(p) ? b.name : title), badges[0].name)
export const levelInfo = (xp: number) => ({ level: Math.floor(xp / 100) + 1, progress: xp % 100, total: 100 })
export const missionKey = (world: World, level: number) => `${world}-${level}`
export const cleared = (p: Player, w: World) => Object.keys(p.missions).filter((k) => k.startsWith(`${w}-`)).length
export const accuracy = (c: Counts) => (c.right + c.wrong ? Math.round((c.right / (c.right + c.wrong)) * 100) : 0)
export const totalStats = (p: Player) =>
  p.stats
    .slice(0, 3)
    .reduce((s, x) => ({ right: s.right + x.right, wrong: s.wrong + x.wrong }), { right: 0, wrong: 0 })
export const countRight = (attempts: Attempt[]) => attempts.filter((a) => a.right).length
export const dateLabel = (date: number) =>
  new Date(date).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
export const scoreOrder = (players: Player[], byTime = false) =>
  [...players].sort((a, b) => (byTime ? b.best - a.best : b.xp - a.xp || b.stars - a.stars))

const campaignDifficulty: Tier[] = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3]
const mixedPlan: World[] = [0, 1, 2, 1, 0, 2, 1, 0, 2, 1]

export function createRun(config: Config, store: Store, player: Player): Run {
  const { mode, world = 0, level = 1 } = config
  const questions: Question[] = []
  const fixed = store.difficulty
  const diff = (d: Tier): Tier => (fixed === 'auto' ? d : fixed)
  const add = (w: World, d: Tier, input = false, focus = '') => {
    let q = randomQuestion(w, d, input, focus)
    for (let i = 0; i < 75; i++) {
      if (!questions.some((other) => q.ask === other.ask) && (i > 25 || !player.recent.includes(q.ask))) break
      q = randomQuestion(w, d, input, focus)
    }
    questions.push(q)
  }
  let title: string
  switch (mode) {
    case 'adventure': {
      const { name, q } = missions[world][level - 1]
      title = `Level ${level}: ${name}`
      questions.push(q)
      if (level === 10) {
        add(world, diff(2), false, world === 1 ? 'ons' : '')
        add(world, diff(3), true)
      } else if (fixed !== 'auto' && fixed !== campaignDifficulty[level - 1]) add(world, fixed, fixed > 0)
      break
    }
    case 'battle': {
      title = `Pertarungan: ${worlds[world].name}`
      const challenges = [...onsSkills, 'kuintal-kg', 'ton-kg']
      for (let i = 0; i < 8; i++)
        add(world, diff(campaignDifficulty[i + 1]), i === 3 || i === 6, world === 1 ? challenges[i] : '')
      break
    }
    case 'time': {
      title = 'Tantangan Waktu'
      let ons = false
      shuffle(mixedPlan).forEach((w, i) => {
        const requireOns = w === 1 && !ons
        add(w, diff(i < 5 ? 0 : i < 9 ? 1 : 2), false, requireOns ? 'ons' : '')
        if (requireOns) ons = true
      })
      break
    }
    case 'boss': {
      title = 'Raja Kegelapan Matematika'
      for (let i = 0; i < 15; i++) {
        const w = (i % 3) as World
        add(
          w,
          i < 4 ? 0 : i < 8 ? 1 : i < 12 ? 2 : 3,
          i % 3 === 2 || i === 6 || i === 13,
          [1, 7, 13].includes(i) ? 'ons' : ''
        )
      }
      break
    }
    case 'custom':
      title = 'Latihan Soal Guru'
      questions.push(...shuffle(store.custom))
      break
    case 'training': {
      title = config.focus ? 'Tantangan Master Ons' : `Latihan ${worlds[world].topic}`
      if (config.focus) {
        onsSkills.forEach((skill, i) => add(1, i < 2 ? 0 : 1, i === 2, skill))
      } else {
        const extra = store.custom.filter((q) => q.world === world && (fixed === 'auto' || q.tier === fixed))
        for (let i = 0; i < 5; i++) {
          if (i === 2 && extra.length) questions.push(pick(extra))
          else add(world, diff(i < 2 ? 0 : i < 4 ? 1 : 2), i === 1 || i === 4)
        }
      }
    }
  }
  return { id: makeId(), config, questions, title }
}

export function makeResult(run: Run, attempts: Attempt[], player: Player, quit = false): Result {
  const { mode, world = 0, level = 1 } = run.config
  const correct = countRight(attempts)
  const total = run.questions.length
  const perfect = correct === total && attempts.length === total
  const combat = ['adventure', 'battle', 'boss'].includes(mode)
  const win = !quit && (combat ? correct === total : correct >= total * 0.6)
  const score = attempts.reduce((a, b) => a + b.points, 0)
  const previous = player.missions[missionKey(world, level)] || 0
  let stars = win ? (perfect ? 3 : 1) : 0
  if (mode === 'adventure') stars = Math.max(0, stars - previous)
  const reward =
    win && mode === 'boss'
      ? 150
      : win && (mode === 'battle' || (mode === 'adventure' && level === 10))
        ? 70
        : win
          ? 20
          : 0
  const result: Result = {
    id: run.id,
    config: run.config,
    title: run.title,
    count: total,
    attempts,
    win,
    quit,
    score,
    stars,
    at: Date.now(),
    xp: quit ? 0 : correct * 10 + reward,
    coins: quit ? 0 : correct * 15 + reward,
    badges: [],
  }
  const after = saveResult(player, result)
  result.badges = badges.flatMap((badge, i) => (!badge.test(player) && badge.test(after) ? [i] : []))
  return result
}

export function saveResult(player: Player, result: Result): Player {
  if (player.history.some((r) => r.id === result.id)) return player
  const { mode, world = 0, level = 1 } = result.config
  const p = {
    ...player,
    coins: player.coins + result.coins,
    xp: player.xp + result.xp,
    stars: player.stars + result.stars,
  }
  p.stats = p.stats.map((s) => ({ ...s }))
  const missed = p.mistakes.map((m) => ({ ...m }))
  const skills = new Set(p.onsSkills)
  for (const a of result.attempts) {
    const key = a.right ? 'right' : 'wrong'
    p.stats[a.q.world][key]++
    if (a.q.ons) p.stats[3][key]++
    if (a.right && a.q.skill && onsSkills.includes(a.q.skill)) skills.add(a.q.skill)
    if (!a.right) {
      const old = missed.find((m) => m.question === a.q.ask)
      if (old) old.count++
      else
        missed.unshift({
          question: a.q.ask,
          answer: `${a.q.answer.toLocaleString('id-ID', { maximumFractionDigits: 12 })} ${a.q.unit}`,
          count: 1,
        })
    }
  }
  p.onsSkills = Array.from(skills)
  p.mistakes = missed.sort((a, b) => b.count - a.count).slice(0, 100)
  p.recent = [...result.attempts.map((a) => a.q.ask), ...p.recent].slice(0, 45)
  if (result.win) {
    if (mode === 'adventure') {
      const id = missionKey(world, level)
      p.missions = { ...p.missions, [id]: (p.missions[id] || 0) + result.stars }
    }
    if (mode === 'battle' && !p.bosses.includes(world)) p.bosses = [...p.bosses, world]
    if (mode === 'boss') p.finalWins++
  }
  if (mode === 'time' && !result.quit) p.best = Math.max(player.best, result.score)
  p.history = [result, ...player.history].slice(0, 50)
  return p
}
