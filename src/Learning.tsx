import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CircleHelp,
  Lightbulb,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Weight,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useGame } from './context'
import { art, heroArt } from './model'
import {
  convert,
  examples,
  explain,
  facts,
  fmt,
  ladders,
  readNumber,
  symbols,
  units,
  worlds,
  type Example,
  type World,
} from './math'
import { Btn, Steps, Tabs } from './ui'
import { sound } from './sound'
import './learning.css'

function Ladder({
  world,
  from,
  to,
  current,
  onSelect,
}: {
  world: World
  from: string
  to: string
  current: string
  onSelect: (s: string) => void
}) {
  const { player } = useGame()
  return (
    <div
      className="ladder-scene"
      style={{ backgroundImage: `linear-gradient(#062661aa,#051d4a88),url('${art('arena-' + world)}')` }}
    >
      <div className="ladder-rules">
        <span>
          <ArrowDown size={18} /> Turun &times; 10
        </span>
        <span>
          <ArrowUp size={18} /> Naik &divide; 10
        </span>
      </div>
      <div className="stairs">
        {ladders[world].map((u, i) => {
          const focus = units[current].power === units[u].power
          const end = units[to].power === units[u].power,
            start = units[from].power === units[u].power
          return (
            <button
              key={u}
              style={{ marginLeft: `${i * 5.6}%` }}
              className={'stair ' + (focus ? 'active' : end || start ? 'selected' : '')}
              onClick={() => onSelect(u)}
            >
              <b>{u}</b> <span>{units[u].name}</span>
              {focus && (
                <motion.img
                  layoutId="ladder-ninja"
                  transition={{ duration: 0.35 }}
                  src={art(heroArt(player, true))}
                  alt="Ninja"
                />
              )}
            </button>
          )
        })}
      </div>
      <small>Ketuk dua anak tangga untuk memilih satuan asal dan tujuan.</small>
    </div>
  )
}

function Balance({ from, to, done }: { from: string; to: string; done: boolean }) {
  return (
    <div className={'mini-scale ' + (done ? 'balanced' : '')} aria-label="Timbangan dua satuan berat">
      <Scale size={42} strokeWidth={2.35} />
      <div>
        <i>
          <Weight size={20} />
          {from}
        </i>
        <i>
          <Weight size={20} />
          {to}
        </i>
      </div>
    </div>
  )
}

function UnitMenu({
  label,
  value,
  onChange,
  world,
}: {
  label: string
  value: string
  world: World
  onChange: (u: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {symbols[world].map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </label>
  )
}

function Simulator({
  world,
  preset,
  tutorial,
  finish,
}: {
  world: World
  preset: Example
  tutorial: boolean
  finish: () => void
}) {
  const { store } = useGame()
  const [raw, setRaw] = useState(fmt(preset[0]))
  const [from, setFrom] = useState(preset[1])
  const [to, setTo] = useState(preset[2])
  const [choosingTo, setChoosingTo] = useState(false)
  const [frame, setFrame] = useState(-1)
  const [guide, setGuide] = useState(0)
  const [hint, setHint] = useState('')
  const val = readNumber(raw)
  const valid = Number.isFinite(val) && val >= 0 && val <= 10000000 && Number(val.toFixed(3)) === val
  const change = (n: string, start: string, end: string) => {
    setRaw(n)
    setFrom(start)
    setTo(end)
    setFrame(-1)
    setChoosingTo(false)
  }
  const path: string[] = [from]
  const diff = units[from].power - units[to].power
  for (let i = 1; i < Math.abs(diff); i++) {
    const pow = units[from].power - Math.sign(diff) * i
    const point = ladders[world].find((u) => units[u].power === pow)
    if (point) path.push(point)
  }
  if (from !== to) path.push(to)
  const finished = frame === path.length - 1
  const animating = frame >= 0 && !finished
  const current = path[Math.max(frame, 0)] || from
  const prior = path[Math.max(frame - 1, 0)] || from
  const delta = units[frame >= 0 ? prior : from].power - units[frame >= 0 ? current : to].power
  const result = valid ? convert(val, from, frame >= 0 ? current : to) : 0
  useEffect(() => {
    if (!animating) return
    const timer = window.setTimeout(() => {
      setFrame((i) => i + 1)
      sound('power')
    }, 720)
    return () => clearTimeout(timer)
  }, [animating, frame])
  useEffect(() => {
    if (tutorial && finished && guide === 2) setGuide(3)
  }, [guide, tutorial, finished])

  function select(u: string) {
    if (tutorial) {
      const goal = ladders[world][guide === 0 ? 0 : 3]
      if (guide > 1) return
      if (u !== goal) {
        setHint(`Cari satuan ${goal} di tangga.`)
        sound('miss')
        return
      }
      change('2', ladders[world][0], guide === 1 ? u : ladders[world][0])
      setGuide(guide + 1)
      setHint('')
      sound('hit')
    } else {
      if (choosingTo) setTo(u)
      else setFrom(u)
      setFrame(-1)
      setChoosingTo(!choosingTo)
    }
  }
  const play = () => setFrame(store.motion ? 0 : path.length - 1)
  const guideSteps = [
    `Pilih satuan asal. Ketuk ${ladders[world][0]} di tangga.`,
    `Sekarang, ketuk ${ladders[world][3]} sebagai tujuan.`,
    'Tekan Mulai Simulasi. Ikuti ninja yang turun tiga tingkat. Setiap langkah dikalikan 10.',
    'Bagus! Kini coba arah sebaliknya. Kalau naik satu tingkat, berapa faktor pembaginya?',
    'Tepat! Turun tiga tingkat dikali 1.000, naik tiga tingkat dibagi 1.000. Kini kamu siap berlatih.',
  ]
  return (
    <div className="sim-layout fade-up">
      <Ladder world={world} from={from} to={to} current={current} onSelect={select} />
      <div className="sim-controls">
        {tutorial ? (
          <>
            <h3>Tutorial {Math.min(4, guide + 1)} dari 4</h3>
            <div className="info-line gold">
              <Lightbulb size={22} />
              {guideSteps[guide]}
            </div>
            {hint && (
              <b className="text-amber-800" role="alert">
                {hint}
              </b>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <h3>Simulasi {worlds[world].topic}</h3>
              {world === 1 && <Balance from={from} to={to} done={!animating} />}
            </div>
            <div className="sim-fields">
              <label>
                Nilai
                <input
                  inputMode="decimal"
                  maxLength={13}
                  value={raw}
                  onChange={(e) => change(e.target.value, from, to)}
                />
              </label>
              <UnitMenu world={world} label="Dari" value={from} onChange={(v) => change(raw, v, to)} />
              <button className="flip-unit" aria-label="Tukar satuan" onClick={() => change(raw, to, from)}>
                <ArrowLeftRight size={20} />
              </button>
              <UnitMenu world={world} label="Ke" value={to} onChange={(v) => change(raw, from, v)} />
            </div>
            {world === 1 && (
              <div className="presets">
                {[examples[1][3], examples[1][8], examples[1][7], examples[1][9]].map(([n, f, t]) => (
                  <button key={f + t} aria-pressed={from === f && to === t} onClick={() => change(fmt(n), f, t)}>
                    {f} <ArrowRight size={13} />
                    {t}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {(!tutorial || guide >= 2) &&
          (valid ? (
            <div className="sim-answer" aria-live="polite">
              <span>{animating || finished ? `Langkah ${frame} dari ${path.length - 1}` : 'Hasil konversi'}</span>
              <motion.strong key={frame} initial={{ scale: 0.94 }} animate={{ scale: 1 }}>
                {fmt(val)} {from} = {fmt(result)} {frame >= 0 ? current : to}
              </motion.strong>
              <span>
                {frame === 0
                  ? 'Mulai dari satuan asal'
                  : delta === 0
                    ? 'Nilai kedua satuan sama'
                    : `${fmt(convert(val, from, frame > 0 ? prior : from))} ${delta > 0 ? '\u00d7' : '\u00f7'} ${fmt(10 ** Math.abs(delta))} = ${fmt(result)}`}
              </span>
            </div>
          ) : (
            <div role="alert" className="info-line gold">
              Masukkan bilangan 0 sampai 10.000.000 dengan maksimal 3 angka desimal. Gunakan koma, misalnya 2,5.
            </div>
          ))}
        {(!tutorial || guide === 2) && (
          <Btn color="blue" disabled={!valid || animating || from === to} onClick={play}>
            {finished ? <RotateCcw size={19} /> : <Play size={19} fill="white" />}
            {finished
              ? 'Ulangi Simulasi'
              : animating
                ? 'Ninja bergerak...'
                : from === to
                  ? 'Pilih satuan berbeda'
                  : 'Mulai Simulasi'}
          </Btn>
        )}
        {tutorial && guide === 3 && (
          <div className="flex gap-2">
            {[10, 100, 1000].map((n) => (
              <Btn
                key={n}
                className="flex-1"
                onClick={() => {
                  if (n === 10) {
                    setGuide(4)
                    setHint('')
                    sound('hit')
                  } else {
                    setHint('Ingat, hanya satu tingkat. Coba lagi!')
                    sound('miss')
                  }
                }}
              >
                {fmt(n)}
              </Btn>
            ))}
          </div>
        )}
        {tutorial && guide === 4 && (
          <Btn color="green" onClick={finish}>
            Selesai Tutorial
          </Btn>
        )}
        {!tutorial && (
          <p className="text-sm">
            {world === 1
              ? 'Di Indonesia, 1 ons sama dengan 100 gram atau 1 hektogram (hg). Sepuluh ons sama dengan 1 kilogram.'
              : world === 2
                ? 'Untuk satuan kubik: 1 m\u00b3 = 1.000 L, 1 dm\u00b3 = 1 L, dan 1 cm\u00b3 = 1 mL.'
                : 'Dari satuan besar ke kecil, turun dan kalikan 10 setiap tingkat. Ke arah sebaliknya, naik dan bagi 10.'}
          </p>
        )}
      </div>
    </div>
  )
}

function Material({ world, tryIt }: { world: World; tryIt: (q: Example) => void }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 fade-up">
      <div className="space-y-3">
        <h3>Konversi Satuan {worlds[world].topic}</h3>
        <p>
          {
            [
              'Jarak adalah panjang lintasan antara dua tempat. Gunakan km untuk jarak antarkota dan cm untuk panjang pensil.',
              'Berat beras biasanya dinyatakan dalam kilogram. Gunakan ons untuk benda lebih ringan, kuintal atau ton untuk muatan besar.',
              'Volume menyatakan banyaknya ruang yang ditempati benda. Liter dan mililiter sering dipakai untuk menakar air.',
            ][world]
          }
        </p>
        <p className="font-black">{ladders[world].join(' > ')}</p>
        <p>Turun satu tingkat dikali 10, naik satu tingkat dibagi 10. Dua tingkat berarti 10 &times; 10 = 100.</p>
        <div className="info-line gold">
          <Lightbulb size={22} />
          {
            [
              '1 kilometer lebih panjang daripada 1 meter. Semakin kecil satuannya, semakin besar angkanya.',
              'Khusus di Indonesia, 1 ons sama dengan 100 gram atau 1 hektogram. Ons bukan gram: 5 ons berarti 500 gram.',
              'Tangga liter berbeda dengan tangga kubik. Antar tingkat kubik, kalikan atau bagi dengan 1.000, bukan 10.',
            ][world]
          }
        </div>
        <h4>Hubungan penting</h4>
        <ul className="grid gap-1 font-extrabold text-blue-900 sm:grid-cols-2">
          {facts[world].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-3">Contoh &amp; Pembahasan</h3>
        <div className="scroll-list">
          {examples[world].map(([n, f, t]) => (
            <details className="fold" key={f + t + n}>
              <summary>
                {fmt(n)} {f} = {fmt(convert(n, f, t))} {t}
              </summary>
              <Steps list={explain(n, f, t)} />
              <Btn className="compact mt-3" onClick={() => tryIt([n, f, t])}>
                Coba di simulator
              </Btn>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Learning() {
  const { begin, store, route } = useGame()
  const [world, setWorld] = useState<World>(route.world ?? 0)
  const [view, setView] = useState(0)
  const [preset, setPreset] = useState<Example>(examples[world][0])
  return (
    <div className="space-y-4">
      <Tabs
        labels={worlds.map((w) => (
          <>
            <img src={art('island-' + w.id)} alt="" />
            {w.topic}
          </>
        ))}
        current={world}
        onChange={(v) => {
          setWorld(v as World)
          setPreset(examples[v][0])
        }}
        label="Materi pelajaran"
      />
      <div className="lesson-nav">
        {['Simulasi', 'Materi & Contoh', 'Tutorial'].map((s, i) => (
          <button key={s} aria-pressed={view === i} onClick={() => setView(i)}>
            {i === 0 ? <Sparkles size={17} /> : i === 1 ? <BookOpen size={17} /> : <CircleHelp size={17} />}
            {s}
          </button>
        ))}
      </div>
      {view === 1 ? (
        <Material
          world={world}
          tryIt={(v) => {
            setPreset(v)
            setView(0)
          }}
        />
      ) : (
        <Simulator
          key={world + '-' + view}
          world={world}
          preset={view === 2 ? [2, ladders[world][0], ladders[world][0]] : preset}
          tutorial={view === 2}
          finish={() => setView(0)}
        />
      )}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-blue-200 pt-4 pb-1">
        <small className="mr-auto max-sm:text-center max-sm:w-full">Latihan: 5 soal tanpa batas waktu</small>
        {store.custom.length > 0 && (
          <Btn color="purple" onClick={() => begin({ mode: 'custom' })}>
            Soal Guru
          </Btn>
        )}
        {world === 1 && (
          <Btn color="orange" onClick={() => begin({ mode: 'training', world, focus: 'ons' })}>
            Tantangan Master Ons
          </Btn>
        )}
        <Btn color="green" className="max-sm:w-full" onClick={() => begin({ mode: 'training', world })}>
          Mulai Latihan <ArrowRight size={18} />
        </Btn>
      </div>
    </div>
  )
}
