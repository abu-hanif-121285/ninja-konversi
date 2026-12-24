import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { GameContext, type GameContextValue, type Route } from './context'
import { art, createRun, playerKey, readStore, type Config, type Result, type Run } from './model'
import { readCheckpoint } from './quiz'
import { releaseAudio, setSound, sound, unlockAudio } from './sound'
import { Home } from './Home'
import { Frame } from './ui'
import { Collection, Credits, Guide, Heroes, Login, Profile, Settings } from './Profile'
import { Learning } from './Learning'
import { BattleSetup, FinalSetup, MapPage, Region, TimeSetup } from './Modes'
import { Play } from './Play'
import { Evaluation, Ranking, ResultPage } from './Reports'
import { Teacher } from './Teacher'

const screens = {
  profile: ['Profil Ninja', 'shuriken', Profile, 'small'],
  login: ['Masuk Ninja', 'fighter-0', Login, 'small'],
  heroes: ['Pilih Karakter', 'shuriken', Heroes, 'medium'],
  settings: ['Pengaturan', 'gear', Settings, 'small'],
  credits: ['Kredit', 'star', Credits, 'small'],
  learn: ['Belajar', 'book', Learning, 'wide'],
  map: ['Peta Petualangan', 'gamepad', MapPage, 'wide'],
  region: ['Misi Petualangan', 'gamepad', Region, 'wide'],
  battle: ['Pertarungan Ninja', 'swords', BattleSetup, 'medium'],
  time: ['Tantangan Waktu', 'clock', TimeSetup, 'small'],
  final: ['Bos Final', 'swords', FinalSetup, 'medium'],
  evaluation: ['Evaluasi', 'cup', Evaluation, 'medium'],
  ranking: ['Peringkat', 'cup', Ranking, 'medium'],
  collection: ['Koleksi & Reward', 'chest', Collection, 'medium'],
  guide: ['Petunjuk', 'guide', Guide, 'medium'],
  teacher: ['Mode Guru', 'teacher', Teacher, 'wide'],
} as const

function PageWindow({ route, nested }: { route: Route; nested: boolean }) {
  if (route.page === 'home') return null
  const [title, icon, Content, size] = screens[route.page]
  return (
    <Frame title={title} icon={icon} size={size} nested={nested}>
      <Content />
    </Frame>
  )
}

function setupRoute(config: Config): Route {
  const pages = {
    training: 'learn',
    adventure: 'region',
    time: 'time',
    battle: 'battle',
    custom: 'learn',
    boss: 'final',
  } as const
  return { page: pages[config.mode], world: config.world, tab: config.seconds }
}

export default function App() {
  const [store, setStore] = useState(readStore)
  const player = store.players.find((p) => p.id === store.active)!
  const [saved] = useState(() => readCheckpoint(player))
  const [stack, setStack] = useState<Route[]>(() => (saved ? [setupRoute(saved.run.config)] : []))
  const [splash, setSplash] = useState(true)
  const [run, setRun] = useState<Run | null>(saved?.run ?? null)
  const [result, setResult] = useState<Result | null>(null)
  const [storageIssue, setStorageIssue] = useState(false)
  const route: Route = stack[stack.length - 1] || { page: 'home' }
  const inPanel = route.page !== 'home' || !!run || !!result

  useEffect(() => {
    const timer = window.setTimeout(() => setSplash(false), 850)
    const interaction = (ev: MouseEvent) => {
      unlockAudio()
      if (ev.target instanceof Element && ev.target.closest('button,summary')) sound('tap')
    }
    window.addEventListener('click', interaction, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('click', interaction, true)
      releaseAudio()
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(playerKey, JSON.stringify(store))
    } catch {
      setStorageIssue(true)
    }
    setSound(store.music, store.effects)
  }, [store])

  const back = useCallback(() => {
    if (run) setRun(null)
    else if (result) setResult(null)
    else setStack((s) => s.slice(0, -1))
  }, [result, run])
  const finish = useCallback((r: Result) => {
    setRun(null)
    setResult(r)
  }, [])
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !run) back()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [run, back])
  useEffect(() => {
    document.body.style.overflow = inPanel ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [inPanel])

  const value: GameContextValue = {
    store,
    player,
    route,
    setStore,
    back,
    updatePlayer: (update) =>
      setStore((s) => ({ ...s, players: s.players.map((p) => (p.id === s.active ? update(p) : p)) })),
    open: (page, options) => {
      setResult(null)
      setStack((s) => [...s, { page, ...options }])
    },
    home: () => {
      setStack([])
      setRun(null)
      setResult(null)
    },
    begin: (config) => {
      const setup = setupRoute(config)
      if (setup.page === route.page && config.mode !== 'custom') setStack((s) => [...s.slice(0, -1), setup])
      setRun(createRun(config, store, player))
      setResult(null)
    },
  }

  return (
    <GameContext.Provider value={value}>
      <MotionConfig reducedMotion={store.motion ? 'user' : 'always'}>
        <div className={store.motion ? '' : 'no-motion'}>
          <div inert={inPanel} aria-hidden={inPanel}>
            <Home />
          </div>
          {run ? (
            <Play run={run} key={run.id} finish={finish} saved={saved?.run.id === run.id ? saved : null} />
          ) : result ? (
            <ResultPage result={result} />
          ) : (
            <PageWindow key={route.page} route={route} nested={stack.length > 1} />
          )}
          {splash && !inPanel && (
            <div className="splash">
              <img src={art('logo')} alt="Ninja Math Adventure" />
              <i />
            </div>
          )}
          {storageIssue && (
            <button
              className="fixed inset-x-0 bottom-0 z-50 bg-red-700 p-2 text-white"
              onClick={() => setStorageIssue(false)}
            >
              Penyimpanan lokal tidak tersedia atau penuh. Progres baru hanya tersimpan di sesi ini. Ketuk untuk
              menutup.
            </button>
          )}
        </div>
      </MotionConfig>
    </GameContext.Provider>
  )
}
