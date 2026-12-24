import { useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Crown,
  Heart,
  LockKeyhole,
  Play,
  Shield,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react'
import { useGame } from './context'
import { fmt, missions, tiers, worlds, type World } from './math'
import { art, cleared, missionKey } from './model'
import { Btn, Meter, Tabs } from './ui'
import './modes.css'

export function MapPage() {
  const { player, open } = useGame()
  return (
    <div className="map-page">
      <div className="map-intro">
        <h3>Selamatkan Desa Matematika!</h3>
        <p>Raja Kegelapan merebut tiga wilayah. Pilih wilayah, selesaikan misinya, lalu taklukkan sang raja!</p>
      </div>
      <div className="map-routes">
        {worlds.map((w) => (
          <button key={w.id} onClick={() => open('region', { world: w.id })}>
            <img src={art('island-' + w.id)} alt="" />
            <span>
              <b>{w.name}</b>
              <small>{cleared(player, w.id)} / 10 misi</small>
              <Meter kind="orange" value={cleared(player, w.id) * 10} />
            </span>
          </button>
        ))}
      </div>
      <button className="boss-link" onClick={() => open('final')}>
        <img src={art('boss-3')} alt="" />
        <span>
          <strong>Bos Final</strong>
          <small>Raja Kegelapan Matematika</small>
        </span>
        {player.finalWins > 0 && <Trophy className="text-amber-300" />}
        <ChevronRight className="ml-auto" />
      </button>
    </div>
  )
}

function RegionBanner({
  world,
  battle = false,
  final = false,
}: {
  world: World
  battle?: boolean
  final?: boolean
}) {
  const { player } = useGame()
  const id = final ? 3 : world
  return (
    <div
      className="region-banner"
      style={{
        backgroundImage: `linear-gradient(90deg,#071737e6, #091f4f77, transparent),url('${art(`arena-${id}`)}')`,
      }}
    >
      <span className="region-text">
        <small>{battle ? 'Bos Wilayah' : final ? 'Bos Final' : `Konversi Satuan ${worlds[world].topic}`}</small>
        <strong>{battle ? worlds[world].boss : final ? 'Raja Kegelapan Matematika' : worlds[world].name}</strong>
        {battle ? (
          <span>{player.bosses.includes(world) ? 'Sudah dikalahkan' : 'Arena ' + worlds[world].name}</span>
        ) : final ? (
          <span>Selamatkan Desa Matematika!</span>
        ) : (
          <span>{worlds[world].intro}</span>
        )}
      </span>
      <img src={art('boss-' + id)} alt={final ? 'Raja Kegelapan' : worlds[world].boss} />
    </div>
  )
}

export function Region() {
  const { route, player, open, begin } = useGame()
  const w = route.world ?? 0
  const n = cleared(player, w)
  const level = Math.min(n + 1, 10)
  const start = (i: number) => begin({ mode: 'adventure', world: w, level: i })
  return (
    <div className="space-y-5">
      <RegionBanner world={w} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3>Pilih Level</h3>
        <b>{n} / 10 misi selesai</b>
      </div>
      <div className="level-path">
        {missions[w].map((m, i) => {
          const stars = player.missions[missionKey(w, i + 1)] || 0
          return (
            <button
              key={i}
              className={stars ? 'finished' : i === n ? 'ready' : ''}
              disabled={i > n}
              onClick={() => start(i + 1)}
            >
              <span>
                {i === 9 ? <Crown size={18} /> : i > n ? <LockKeyhole size={15} /> : null} {i + 1}
              </span>
              <b>{m.name}</b>
              {stars ? (
                <div>
                  {Array.from({ length: 3 }, (_, j) => (
                    <img
                      key={j}
                      src={art('star')}
                      alt={stars > j ? 'Bintang' : ''}
                      className={stars > j ? '' : 'grayscale opacity-40'}
                    />
                  ))}
                </div>
              ) : (
                <small>{i === 9 ? 'Bos' : tiers[m.q.tier]}</small>
              )}
            </button>
          )
        })}
      </div>
      <p className="text-center text-sm">
        {n === 10
          ? 'Semua level terbuka. Ulangi misi untuk meraih tiga bintang!'
          : 'Selesaikan satu level untuk membuka level berikutnya. Jawaban salah bisa dicoba lagi.'}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pb-1">
        <Btn color="light" onClick={() => open('learn', { world: w })}>
          Belajar {worlds[w].topic}
        </Btn>
        {n < 10 ? (
          <Btn color="orange" onClick={() => start(level)}>
            <Play size={18} fill="white" />
            Mulai Level {level}
          </Btn>
        ) : (
          <Btn color="purple" onClick={() => open('map')}>
            Pilih Wilayah
          </Btn>
        )}
      </div>
    </div>
  )
}

function DifficultyNote() {
  const { store } = useGame()
  return store.difficulty === 'auto' ? null : (
    <div className="text-center text-sm font-black text-indigo-800">
      Tingkat dari guru: {tiers[store.difficulty]}
    </div>
  )
}

export function BattleSetup() {
  const { route, begin, open, player } = useGame()
  const [w, setWorld] = useState<World>(route.world ?? 0)
  return (
    <div className="space-y-5">
      <Tabs
        labels={worlds.map((x) => x.name)}
        current={w}
        onChange={(v) => setWorld(v as World)}
        label="Pilih arena"
      />
      <RegionBanner world={w} battle />
      <div className="battle-guide">
        <p>
          <Heart fill="#f53849" color="#a9102a" />
          Kamu punya 3 nyawa. Jawaban salah memicu serangan balik.
        </p>
        <p>
          <Swords color="#1253b6" />
          Jawab benar untuk mengalahkan 5 penjaga, lalu serang bos 3 kali.
        </p>
        <p>
          <Zap fill="#ffcf00" color="#d68800" />
          Setelah 3 serangan, aktifkan perisai agar nyawamu tidak berkurang saat salah.
        </p>
      </div>
      {w === 1 && (
        <div className="info-line gold">
          <Shield />
          Misi khusus: ubah kg, ons, gram, kuintal, dan ton. Penguasaan Master Ons: {player.onsSkills.length}/4.
        </div>
      )}
      <DifficultyNote />
      <div className="flex flex-wrap justify-center gap-3 pb-1">
        <Btn color="purple" onClick={() => open('final')}>
          <Crown size={20} />
          Bos Final
        </Btn>
        <Btn color="red" onClick={() => begin({ mode: 'battle', world: w })}>
          <Swords size={20} />
          Mulai Pertarungan
        </Btn>
      </div>
    </div>
  )
}

export function TimeSetup() {
  const { begin, player, route } = useGame()
  const [secs, setSecs] = useState(route.tab ?? 20)
  return (
    <div className="space-y-5 pb-1 text-center">
      <img className="mx-auto h-28 drop-shadow-lg" src={art('clock')} alt="" />
      <h3>10 soal, secepat kilat!</h3>
      <p>
        Jawab soal acak tentang jarak, berat, ons, dan volume. Benar +100 poin dan bonus 2 poin per detik tersisa.
        Salah atau kehabisan waktu: 0 poin.
      </p>
      <div>
        <h4 className="mb-3">Waktu tiap soal</h4>
        <Tabs
          current={[15, 20, 30].indexOf(secs)}
          labels={[15, 20, 30].map((t) => `${t} detik`)}
          onChange={(i) => setSecs([15, 20, 30][i])}
        />
      </div>
      <DifficultyNote />
      <div className="flex items-center justify-center gap-2 text-blue-900">
        <Trophy size={19} color="#a26200" fill="#ffd136" /> Rekor terbaik: <b>{fmt(player.best)} poin</b>
      </div>
      <Btn className="big w-full" color="purple" onClick={() => begin({ mode: 'time', seconds: secs })}>
        <Clock3 size={21} />
        Mulai Tantangan
      </Btn>
    </div>
  )
}

export function FinalSetup() {
  const { begin, player } = useGame()
  return (
    <div className="space-y-5 pb-1 text-center">
      <RegionBanner world={0} final />
      <h3>Pertarungan Penentu</h3>
      <p>
        Jawab 15 soal campuran dari mudah hingga HOTS. Gunakan ilmu jarak, berat, ons, dan volume untuk
        menghabiskan energi Raja Kegelapan. Jika salah, pelajari langkahnya lalu coba lagi.
      </p>
      <div className="info-line gold justify-center">
        <Trophy size={24} />
        {player.finalWins ? (
          <span className="flex items-center gap-2">
            <Check size={17} />
            Sudah menang {player.finalWins} kali. Main lagi untuk meningkatkan nilai!
          </span>
        ) : (
          <span>
            Menangkan gelar <b>Legenda Matematika</b> dan bonus 150 Koin Ninja!
          </span>
        )}
      </div>
      <Btn className="big" color="purple" onClick={() => begin({ mode: 'boss' })}>
        Lawan Raja Kegelapan <ArrowRight size={22} />
      </Btn>
    </div>
  )
}
