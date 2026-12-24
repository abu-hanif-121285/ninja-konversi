import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Lightbulb,
  RotateCcw,
  Shield,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react'
import { useGame } from './context'
import { fmt, missions, options, readNumber, tiers, worlds, type Question } from './math'
import { art, makeResult, saveResult, type Result, type Run } from './model'
import {
  canRetry,
  firstRound,
  nextRound,
  respond,
  saveCheckpoint,
  sceneFor,
  type Checkpoint,
  type Round,
  type SceneCommand,
} from './quiz'
import { sound } from './sound'
import { mountStage } from './stage'
import { Btn, Frame, Meter, Steps } from './ui'
import './play.css'

function Arena({ scene }: { scene: SceneCommand }) {
  const { player, store } = useGame()
  const host = useRef<HTMLDivElement>(null)
  const command = useRef(scene)
  useEffect(() => {
    command.current = scene
  }, [scene])
  useEffect(() => {
    let release: (() => void) | undefined
    let closed = false
    queueMicrotask(() => {
      if (!closed && host.current) {
        const animate = store.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        release = mountStage(host.current, player, animate, () => command.current)
      }
    })
    return () => {
      closed = true
      release?.()
    }
  }, [player.hero, player.outfit, player.weapon, store.motion])
  return (
    <div className="arena" style={{ backgroundImage: `url('${art(`arena-${scene.theme}`)}')` }}>
      <div ref={host} className="phaser-canvas" aria-hidden="true" />
      <div className="combat-name left">
        {player.name}
        {scene.protected && <Shield size={16} fill="#3de5f2" />}
      </div>
      <div className="combat-name right">
        {scene.label}
        {scene.max > 1 && (
          <span>
            {scene.hp}/{scene.max}
          </span>
        )}
      </div>
      {scene.max > 1 && (
        <div className="enemy-health">
          <Meter kind="red" value={(100 * scene.hp) / scene.max} />
        </div>
      )}
    </div>
  )
}

function AnswerArea({ q, submit }: { q: Question; submit: (answer: number) => void }) {
  const [raw, setRaw] = useState('')
  const [error, setError] = useState(false)
  const choices = useMemo(() => options(q), [q])
  function enter(e: FormEvent) {
    e.preventDefault()
    const n = readNumber(raw)
    if (!Number.isFinite(n)) {
      setError(true)
      return
    }
    submit(n)
  }
  if (q.input)
    return (
      <form className="short-answer" onSubmit={enter}>
        <label>
          Jawabanmu
          <span>
            <input
              value={raw}
              maxLength={22}
              inputMode="decimal"
              placeholder="Tulis angka"
              autoComplete="off"
              onChange={(e) => {
                setRaw(e.target.value)
                setError(false)
              }}
            />
            <b>{q.unit}</b>
          </span>
        </label>
        <Btn type="submit" color="green" disabled={!raw.trim()}>
          Jawab <ArrowRight size={20} />
        </Btn>
        {error ? (
          <b role="alert" className="col-span-full text-red-700">
            Ketik angka saja. Contoh: 5000 atau 2,5.
          </b>
        ) : (
          <small>Tanpa satuan. Gunakan koma untuk desimal, misalnya 2,5.</small>
        )}
      </form>
    )
  return (
    <div className="answers">
      {choices.map((choice, i) => (
        <button className={'answer answer-' + i} key={i} onClick={() => submit(choice)}>
          <i>{'ABCD'[i]}</i>
          <span>
            {fmt(choice)} {q.unit}
          </span>
        </button>
      ))}
    </div>
  )
}

function QuestionHeading({ q, allowHint, timed }: { q: Question; allowHint: boolean; timed: boolean }) {
  const [hint, setHint] = useState(false)
  const type = q.custom
    ? 'Soal Guru'
    : q.tier === 3
      ? 'Analisis'
      : q.story
        ? 'Soal cerita'
        : timed
          ? 'Hitung cepat'
          : q.input
            ? 'Isian singkat'
            : 'Pilihan ganda'
  return (
    <div className="quiz-question">
      <small>
        {type}
        {allowHint && (
          <button aria-label="Petunjuk soal" aria-expanded={hint} onClick={() => setHint(!hint)}>
            <Lightbulb size={14} />
            {hint ? 'Tutup petunjuk' : 'Petunjuk'}
          </button>
        )}
      </small>
      <h3 className={q.ask.length < 34 ? 'short' : ''}>{q.ask}</h3>
      {allowHint && hint && (
        <div className="info-line gold mt-3 justify-center text-left" role="status">
          <Lightbulb size={19} />
          {q.steps[0]}
        </div>
      )}
    </div>
  )
}

function Feedback({ round, run, next }: { round: Round; run: Run; next: () => void }) {
  const { q, right, given, points } = round.feedback!
  const { mode, level = 1, world = 0 } = run.config
  const retry = !right && canRetry(run) && !round.result
  const label = given === null ? 'Waktu habis!' : right ? 'Tepat sekali!' : 'Belum tepat'
  const answer = `${fmt(q.answer)} ${q.unit}`
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className={'feedback fade-up ' + (right ? 'correct' : 'incorrect')} aria-live="polite">
      <div className="feedback-line">
        {right ? <CheckCircle2 /> : <XCircle />}
        <strong>{label}</strong>
        {right ? (
          <b>
            +{points} poin{mode === 'time' && points > 100 ? ` (bonus ${points - 100})` : ''}
          </b>
        ) : (
          given !== null && (
            <b>
              Jawabanmu: {fmt(given)} {q.unit}
            </b>
          )
        )}
      </div>
      {right && mode === 'adventure' && (level !== 10 || round.result) && (
        <div className="mb-2 font-black text-emerald-800">{missions[world][level - 1].success}</div>
      )}
      <div className="mb-2 font-black">Jawaban: {answer}</div>
      <Steps list={q.steps} />
      <div className="mt-4 flex justify-center pb-1">
        <Btn color={retry ? 'orange' : right ? 'green' : 'blue'} onClick={next} disabled={!ready}>
          {round.result ? 'Lihat Hasil' : retry ? 'Coba Lagi' : 'Soal Berikutnya'}{' '}
          {retry ? <RotateCcw size={18} /> : <ArrowRight size={18} />}
        </Btn>
      </div>
    </div>
  )
}

interface PlayProps {
  run: Run
  finish: (r: Result) => void
  saved: Checkpoint | null
}
export function Play({ run, finish, saved }: PlayProps) {
  const { player, updatePlayer, back } = useGame()
  const { mode } = run.config
  const secs = run.config.seconds || 20
  const [round, setRound] = useState(saved?.round ?? firstRound)
  const [confirmExit, setConfirmExit] = useState(false)
  const [deadline, setDeadline] = useState(() => saved?.deadline ?? Date.now() + secs * 1000)
  const [remaining, setRemaining] = useState(() => Math.max(0, (deadline - Date.now()) / 1000))
  const lock = useRef(false)
  const panel = useRef<HTMLDivElement>(null)
  const { index, attempts, feedback } = round
  const q = run.questions[index]
  const scene = sceneFor(run, round)
  const isTimed = mode === 'time'
  const isBattle = mode === 'battle'

  useEffect(() => {
    saveCheckpoint(player, { run, round, deadline })
  }, [player, round, run, deadline])

  const submit = useCallback(
    (given: number | null) => {
      if (lock.current || round.feedback) return
      lock.current = true
      const timeLeft = isTimed ? Math.max(0, (deadline - Date.now()) / 1000) : 0
      const updated = respond(run, round, player, isTimed && timeLeft === 0 ? null : given, timeLeft)
      setRound(updated)
      if (isTimed) setRemaining(timeLeft)
      if (updated.result) {
        const result = updated.result
        updatePlayer((p) => saveResult(p, result))
      }
      sound(updated.feedback?.right ? 'hit' : 'miss')
    },
    [deadline, isTimed, player, round, run, updatePlayer]
  )

  useEffect(() => {
    if (!isTimed || feedback) return
    let last = secs
    const tick = () => {
      const t = Math.max(0, (deadline - Date.now()) / 1000)
      if (Math.ceil(t) < last && t <= 3 && t > 0) sound('tick')
      last = Math.ceil(t)
      setRemaining(t)
      if (!t) submit(null)
    }
    const timer = window.setInterval(tick, 100)
    return () => clearInterval(timer)
  }, [isTimed, feedback, deadline, submit, secs])

  const exit = useCallback(() => {
    if (round.result) finish(round.result)
    else setConfirmExit((v) => !v)
  }, [round.result, finish])
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [exit])
  useEffect(() => {
    const parent = panel.current?.closest('.window-body')
    if (parent) parent.scrollTop = 0
  }, [feedback, index])

  function quit() {
    if (round.result) {
      finish(round.result)
      return
    }
    saveCheckpoint(player, null)
    if (attempts.length) {
      const partial = makeResult(run, attempts, player, true)
      updatePlayer((p) => saveResult(p, partial))
      finish(partial)
    } else back()
  }
  function next() {
    if (round.result) {
      finish(round.result)
      return
    }
    setRound(nextRound(run, round))
    setRemaining(secs)
    setDeadline(Date.now() + secs * 1000)
    lock.current = false
  }
  function activate() {
    if (round.energy < 3 || feedback) return
    setRound({ ...round, energy: 0, shield: true })
    sound('power')
  }

  const icon =
    mode === 'boss'
      ? 'boss-3'
      : isTimed
        ? 'clock'
        : isBattle
          ? 'swords'
          : mode === 'adventure'
            ? 'gamepad'
            : 'book'
  const score = attempts.reduce((n, a) => n + a.points, 0)
  return (
    <Frame title={run.title} icon={icon} close={exit} className="play-shade">
      <div className="play-body" ref={panel} inert={confirmExit}>
        <div className="arena-wrap">
          <Arena scene={scene} />
          {isBattle && (
            <div className="battle-status">
              <div className="flex gap-1" aria-label={`${round.lives} nyawa tersisa`}>
                {[1, 2, 3].map((n) => (
                  <Heart
                    size={23}
                    key={n}
                    fill={round.lives >= n ? '#ff3d51' : '#667699'}
                    stroke={round.lives >= n ? '#ffc09e' : '#9faec9'}
                  />
                ))}
              </div>
              <div className="energy">
                <Zap size={17} fill="#ffe55a" stroke="#ffdb2e" /> Energi {round.energy}/3
              </div>
              <button disabled={round.energy < 3 || round.shield || !!feedback} onClick={activate}>
                <Shield size={16} />
                {round.shield ? 'Terlindung' : 'Perisai'}
              </button>
            </div>
          )}
          {isTimed && (
            <div className="time-bar">
              <Clock size={18} />
              <span>{Math.ceil(remaining)} dtk</span>
              <Meter kind={remaining < 5 ? 'red' : 'orange'} value={(remaining / secs) * 100} />
            </div>
          )}
        </div>
        <div className="quiz-content">
          <div className="quiz-info">
            <b>
              Soal {index + 1}/{run.questions.length}
            </b>
            <span>
              {worlds[q.world].topic}
              {q.ons ? ' (ons)' : ''} &middot; {tiers[q.tier]}
            </span>
            <strong>
              <Sparkles size={17} color="#d78906" fill="#ffce44" />
              {fmt(score)} poin
            </strong>
          </div>
          <QuestionHeading
            key={attempts.length}
            q={q}
            allowHint={!feedback && !isTimed && !isBattle && mode !== 'boss'}
            timed={isTimed}
          />
          {feedback ? <Feedback round={round} run={run} next={next} /> : <AnswerArea q={q} submit={submit} />}
        </div>
      </div>
      {confirmExit && (
        <div className="quit-overlay">
          <div role="alertdialog" aria-label="Keluar dari permainan?">
            <h3>Keluar dari permainan?</h3>
            <p>
              Jawaban yang sudah diberikan tetap tercatat. Selesaikan permainan untuk mendapatkan hadiah.
              {isTimed ? ' Waktu tetap berjalan.' : ''}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Btn color="light" onClick={quit}>
                Keluar
              </Btn>
              <Btn color="green" onClick={() => setConfirmExit(false)}>
                Lanjut Main
              </Btn>
            </div>
          </div>
        </div>
      )}
    </Frame>
  )
}
