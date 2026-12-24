import test from 'node:test'
import assert from 'node:assert/strict'
import { convert, cube, examples, fmt, missions, options, readNumber, worlds, type Question } from '../src/math'
import {
  badges,
  createRun,
  newPlayer,
  readStore,
  saveResult,
  totalStats,
  type Player,
  type Run,
} from '../src/model'
import { firstRound, nextRound, readCheckpoint, respond, saveCheckpoint, sceneFor } from '../src/quiz'

const store = readStore()
const initial = newPlayer('Siswa Uji')

function checkQuestion(q: Question) {
  assert.ok(q.answer > 0 && Number.isFinite(q.answer), q.ask)
  assert.equal(readNumber(fmt(q.answer)), q.answer, q.ask)
  const choices = options(q)
  assert.equal(new Set(choices.map(fmt)).size, 4)
  assert.ok(choices.includes(q.answer))
  assert.ok(q.steps.length >= 2)
  if (q.ons) assert.ok(q.steps.some((s) => s.includes('1 ons = 100 gram')))
}

function win(run: Run, p: Player) {
  let round = firstRound
  for (const q of run.questions) {
    round = respond(run, round, p, q.answer, 12)
    if (!round.result) round = nextRound(run, round)
  }
  assert.ok(round.result?.win)
  return saveResult(p, round.result)
}

test('Indonesian notation and metric ladders, including extra units', () => {
  const factors = [
    { km: 1000000, hm: 100000, dam: 10000, m: 1000, dm: 100, cm: 10, mm: 1 },
    {
      ton: 1000000000,
      kuintal: 100000000,
      kg: 1000000,
      hg: 100000,
      ons: 100000,
      dag: 10000,
      g: 1000,
      dg: 100,
      cg: 10,
      mg: 1,
    },
    {
      kL: 1000000,
      hL: 100000,
      daL: 10000,
      L: 1000,
      dL: 100,
      cL: 10,
      mL: 1,
      [cube[0]]: 1000000,
      [cube[1]]: 1000,
      [cube[2]]: 1,
    },
  ]
  for (const units of factors)
    for (const [from, a] of Object.entries(units))
      for (const [to, b] of Object.entries(units)) {
        for (const v of [0.001, 0.1, 1, 2.5, 25, 7000]) {
          const answer = convert(v, from, to)
          assert.ok(Math.abs((answer - (v * a!) / b!) / answer) < 1e-12, `${v} ${from} -> ${to}`)
          assert.equal(convert(answer, to, from), v)
        }
      }
  assert.throws(() => convert(1, 'kg', 'L'))
  assert.equal(readNumber('100.000,5'), 100000.5)
  assert.equal(readNumber('2.500'), 2500)
  assert.equal(readNumber('2,5'), 2.5)
  assert.equal(readNumber('0.125'), 0.125)
  assert.ok(Number.isNaN(readNumber('5 ons')))
  assert.deepEqual(
    examples[1].map((t) => convert(...t)),
    [2000, 5, 30, 500, 25, 700, 100000, 2000, 0.5, 200]
  )
})

test('All 30 mission answers and every boss level', () => {
  const answers = [
    [5000, 4000, 500, 3, 2500, 7.5, 1750, 590, 85, 800],
    [3000, 2000, 200, 1500, 25, 2000, 2500, 3, 17, 500],
    [2000, 3000, 3000, 4.5, 18, 750, 7000, 2750, 150, 750],
  ]
  let player = initial
  for (const w of worlds) {
    assert.deepEqual(
      missions[w.id].map((m) => m.q.answer),
      answers[w.id]
    )
    for (let level = 1; level <= 10; level++) {
      const run = createRun({ mode: 'adventure', level, world: w.id }, store, player)
      assert.equal(run.questions.length, level === 10 ? 3 : 1)
      run.questions.forEach(checkQuestion)
      player = win(run, player)
    }
  }
  assert.equal(Object.keys(player.missions).length, 30)
  assert.equal(player.stars, 90)
  assert.deepEqual(totalStats(player), { right: 36, wrong: 0 })
  const replay = win(createRun({ mode: 'adventure', level: 1, world: 0 }, store, player), player)
  assert.equal(replay.stars, 90)
  assert.equal(saveResult(replay, replay.history[0]), replay)
})

test('Mixed generators remain solvable and complete for every difficulty', () => {
  for (const difficulty of ['auto', 0, 1, 2, 3] as const)
    for (let i = 0; i < 24; i++) {
      const settings = { ...store, difficulty }
      const timed = createRun({ mode: 'time', seconds: 20 }, settings, initial)
      const boss = createRun({ mode: 'boss' }, settings, initial)
      for (const run of [timed, boss]) {
        assert.equal(run.questions.length, run === timed ? 10 : 15)
        assert.equal(new Set(run.questions.map((q) => q.world)).size, 3)
        assert.ok(run.questions.some((q) => q.ons))
        run.questions.forEach(checkQuestion)
      }
      assert.ok(timed.questions.every((q) => !q.input))
      assert.deepEqual(
        boss.questions.map((q) => q.tier),
        [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3]
      )
      for (const { id } of worlds)
        for (const mode of ['training', 'battle'] as const) {
          const run = createRun({ mode, world: id }, settings, initial)
          assert.equal(run.questions.length, mode === 'training' ? 5 : 8)
          run.questions.forEach(checkQuestion)
        }
    }
})

test('Adventure retries and battle lives, shield and boss energy', () => {
  const run = createRun({ mode: 'adventure', world: 1, level: 2 }, store, initial)
  let r = respond(run, firstRound, initial, 20, 0)
  assert.equal(r.result, null)
  r = nextRound(run, r)
  assert.equal(r.index, 0)
  r = respond(run, r, initial, 2000, 0)
  assert.equal(r.result?.stars, 1)
  const battle = createRun({ mode: 'battle', world: 1 }, store, initial)
  r = respond(battle, { ...firstRound, shield: true }, initial, -1, 0)
  assert.equal(r.lives, 3)
  assert.equal(r.shield, false)
  for (let i = 0; i < 3; i++) r = respond(battle, nextRound(battle, r), initial, -1, 0)
  assert.equal(r.lives, 0)
  assert.equal(r.result?.win, false)
  const p = win(battle, initial)
  assert.equal(p.onsSkills.length, 4)
  assert.ok(badges.find((b) => b.name === 'Master Ons')?.test(p))
  const boss = createRun({ mode: 'boss' }, store, p)
  r = firstRound
  for (let i = 0; i < 15; i++) {
    assert.equal(sceneFor(boss, r).hp, 15 - i)
    r = respond(boss, r, p, boss.questions[i].answer, 0)
    assert.equal(sceneFor(boss, r).hp, 14 - i)
    if (!r.result) r = nextRound(boss, r)
  }
  assert.equal(r.result?.win, true)
  assert.equal(saveResult(p, r.result!).finalWins, 1)
})

test('Time challenge awards speed only on correct responses', () => {
  const run = createRun({ mode: 'time' }, store, initial)
  let r = respond(run, firstRound, initial, null, 0)
  assert.equal(r.feedback?.points, 0)
  r = respond(run, nextRound(run, r), initial, -1, 8)
  assert.equal(r.feedback?.points, 0)
  for (let i = 2; i < 10; i++) r = respond(run, nextRound(run, r), initial, run.questions[i].answer, 12.7)
  assert.equal(r.result?.score, 8 * 124)
  const player = saveResult(initial, r.result!)
  assert.equal(player.best, 8 * 124)
  assert.deepEqual(totalStats(player), { right: 8, wrong: 2 })
})

test('Unfinished games keep their deadline and belong to one profile only', () => {
  const entries = new Map<string, string>()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => entries.get(k) ?? null,
      setItem: (k: string, v: string) => entries.set(k, v),
      removeItem: (k: string) => entries.delete(k),
    },
  })
  try {
    const run = createRun({ mode: 'time' }, store, initial)
    const round = nextRound(run, respond(run, firstRound, initial, run.questions[0].answer, 13))
    const deadline = Date.now() + 20000
    saveCheckpoint(initial, { run, round, deadline })
    assert.equal(readCheckpoint(initial)?.round.index, 1)
    assert.equal(readCheckpoint(initial)?.deadline, deadline)
    assert.equal(readCheckpoint(newPlayer('Ninja lain')), null)
    const finished = win(run, initial)
    assert.equal(readCheckpoint(finished), null)
    saveCheckpoint(initial, null)
    assert.equal(entries.size, 0)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  }
})
