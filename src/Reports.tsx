import { useEffect, useState } from 'react'
import { ArrowRight, Award, Check, ChevronRight, Clock3, Crown, Medal, RotateCcw, Trophy, X } from 'lucide-react'
import { useGame } from './context'
import { fmt, tiers, worlds } from './math'
import {
  accuracy,
  art,
  badges,
  countRight,
  dateLabel,
  heroArt,
  levelInfo,
  scoreOrder,
  totalStats,
  type Player,
  type Result,
} from './model'
import { Avatar } from './Home'
import { Btn, Coins, Count, Frame, Identity, Meter, Steps, Tabs, type Color } from './ui'
import { sound } from './sound'
import './reports.css'

const topicNames = ['Jarak', 'Berat', 'Volume', 'Ons']
const topicColors: Color[] = ['blue', 'orange', 'green', 'purple']

function Review({ result }: { result: Result }) {
  return (
    <div className="scroll-list">
      {result.attempts.map(({ q, given, right }, i) => (
        <details key={i} className="fold review-item">
          <summary>
            <span>
              {right ? <Check size={18} color="#008c45" /> : <X size={18} color="#c71a2c" />}
              {i + 1}. {q.ask}
            </span>
          </summary>
          <small>
            {worlds[q.world].topic} &middot; {tiers[q.tier]}
          </small>
          <p className="my-2">
            Jawabanmu:{' '}
            <b className={right ? 'text-emerald-700' : 'text-red-700'}>
              {given === null ? 'Waktu habis' : `${fmt(given)} ${q.unit}`}
            </b>
          </p>
          <div className="mb-3 font-black">
            Kunci jawaban: {fmt(q.answer)} {q.unit}
          </div>
          <Steps list={q.steps} />
        </details>
      ))}
    </div>
  )
}

function RoundSummary({ r }: { r: Result }) {
  const count = countRight(r.attempts)
  return (
    <div className="result-stats">
      <span>
        <b>{fmt(r.score)}</b> Poin
      </span>
      <span>
        <b>{count}</b> Benar
      </span>
      <span>
        <b>{r.attempts.length - count}</b> Salah
      </span>
      <span>
        <b>{accuracy({ right: count, wrong: r.attempts.length - count })}%</b> Nilai
      </span>
    </div>
  )
}

export function ResultPage({ result: r }: { result: Result }) {
  const { player, store, begin, back, open } = useGame()
  const { world = 0, level = 1, mode } = r.config
  const timed = mode === 'time'
  const final = mode === 'boss' && r.win
  const next = mode === 'adventure' && level < 10 && r.win
  const timedRank = scoreOrder(store.players, true).findIndex((p) => p.id === player.id) + 1
  const title = r.quit
    ? 'Sesi Dihentikan'
    : final
      ? 'Desa Matematika Selamat!'
      : r.win
        ? 'Misi Berhasil!'
        : mode === 'battle'
          ? 'Nyawa Habis'
          : 'Terus Berlatih!'
  useEffect(() => {
    if (!r.quit) sound(r.win ? 'win' : 'lose')
  }, [r])
  return (
    <Frame icon={r.win ? 'cup' : 'guide'} title="Hasil Permainan" size="medium" nested className="result-shade">
      <div className="result-view">
        <div className={'victory ' + (r.win ? 'winner' : '')}>
          {r.win &&
            Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 43) % 99) + '%',
                  backgroundColor: ['#ffe650', '#78f5ff', '#ff9cac', '#ff9900'][i % 4],
                  animationDelay: (i % 9) * -0.37 + 's',
                }}
              />
            ))}
          <img src={art(r.win ? 'cup' : heroArt(player, true))} alt="" />
          <span>
            <h3>{title}</h3>
            <b>{r.title}</b>
            {final && <strong>Gelar spesial: Legenda Matematika</strong>}
          </span>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          <RoundSummary r={r} />
          {!r.quit && (
            <div className="flex flex-wrap items-center justify-center gap-5 text-lg font-black">
              <Count icon="coin" prefix="+" amount={r.coins} />
              <Count icon="star" prefix="+" amount={r.stars} />
              <span>+{fmt(r.xp)} XP</span>
            </div>
          )}
          {r.badges.length > 0 && (
            <div className="info-line gold justify-center">
              <Award />
              Lencana baru: {r.badges.map((i) => badges[i].name).join(', ')}
            </div>
          )}
          {timed && !r.quit && (
            <div className="info-line justify-center">
              <Medal />
              Peringkat #{timedRank} di perangkat ini berdasarkan rekor terbaikmu: {fmt(player.best)} poin.
            </div>
          )}
          {r.quit && (
            <p className="text-center">
              Sesi berhenti sebelum selesai. Tidak ada koin, XP, atau bintang dari sesi ini.
            </p>
          )}
          {!r.win && !r.quit && (
            <p className="text-center">Baca pembahasan di bawah, lalu coba lagi. Kamu pasti bisa!</p>
          )}
          <div className="flex flex-wrap justify-center gap-3 py-1">
            <Btn color="light" onClick={back}>
              Kembali
            </Btn>
            <Btn color="blue" onClick={() => begin(r.config)}>
              <RotateCcw size={18} />
              Main Lagi
            </Btn>
            {next && (
              <Btn color="orange" onClick={() => begin({ mode, level: level + 1, world })}>
                Level Berikutnya <ArrowRight size={19} />
              </Btn>
            )}
            {timed && (
              <Btn color="orange" onClick={() => open('ranking', { tab: 1 })}>
                <Trophy size={18} />
                Peringkat
              </Btn>
            )}
            {r.win && (mode === 'battle' || (mode === 'adventure' && level === 10)) && (
              <Btn color="purple" onClick={() => open('final')}>
                <Crown size={19} />
                Bos Final
              </Btn>
            )}
            {final && (
              <Btn color="orange" onClick={() => open('collection')}>
                Lihat Lencana
              </Btn>
            )}
          </div>
          <h4 className="border-t border-blue-200 pt-4">Pembahasan Jawaban</h4>
          <Review result={r} />
        </div>
      </div>
    </Frame>
  )
}

export function Mastery({ p }: { p: Player }) {
  return (
    <div className="mastery">
      <h4>Penguasaan Materi</h4>
      {[0, 1, 3, 2].map((i) => {
        const c = p.stats[i],
          total = c.right + c.wrong
        return (
          <div className="mastery-row" key={i}>
            <b>{topicNames[i]}</b>
            <Meter kind={topicColors[i]} value={accuracy(c)} />
            <span>{total ? `${accuracy(c)}%` : 'Belum'}</span>
            <small>
              {c.right}/{total}
            </small>
          </div>
        )
      })}
      <small>Benar / jumlah jawaban. Soal ons juga dihitung dalam materi berat.</small>
    </div>
  )
}

export function Overview({ p }: { p: Player }) {
  const totals = totalStats(p)
  return (
    <div className="space-y-5 fade-up">
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <Identity p={p} />
        <Coins p={p} />
      </div>
      <div className="result-stats progress-stats">
        <span>
          <b>{Object.keys(p.missions).length}/30</b>Misi selesai
        </span>
        <span>
          <b>{fmt(totals.right)}</b>Benar
        </span>
        <span>
          <b>{fmt(totals.wrong)}</b>Salah
        </span>
        <span>
          <b>{accuracy(totals)}%</b>Berhasil
        </span>
      </div>
      <Mastery p={p} />
      {p.history.length > 0 && (
        <div>
          <h4>Perkembangan</h4>
          <div className="recent-chart">
            {p.history
              .slice(0, 8)
              .reverse()
              .map((r, i) => {
                const correct = countRight(r.attempts)
                const pct = accuracy({ right: correct, wrong: r.attempts.length - correct })
                return (
                  <span key={r.id} title={r.title + ' ' + dateLabel(r.at)}>
                    <small>{pct}%</small>
                    <i style={{ height: Math.max(3, pct * 0.8) + 'px' }} />
                    <b>{i + 1}</b>
                  </span>
                )
              })}
          </div>
          <small>Persentase jawaban benar hingga 8 sesi terakhir, dari terlama ke terbaru.</small>
        </div>
      )}
    </div>
  )
}

export function History({ p }: { p: Player }) {
  if (!p.history.length)
    return (
      <div className="py-5 text-center">
        <img className="mx-auto mb-3 size-16 object-contain" src={art('book')} alt="" />
        <h4>Belum ada riwayat</h4>
        <p className="mt-2">Mainkan misi untuk melihat pembahasan jawaban di sini.</p>
      </div>
    )
  return (
    <div className="scroll-list fade-up">
      {p.history.map((r) => (
        <details key={r.id} className="fold history-row">
          <summary>
            {r.title}
            <span>{fmt(r.score)} poin</span>
            <small>
              {dateLabel(r.at)} &middot; {r.quit ? 'Dihentikan' : r.win ? 'Menang' : 'Belum berhasil'}
            </small>
          </summary>
          <RoundSummary r={r} />
          <div className="my-3 font-black">Pembahasan</div>
          <Review result={r} />
        </details>
      ))}
    </div>
  )
}

export function Evaluation() {
  const { player, open } = useGame()
  const [tab, setTab] = useState(0)
  return (
    <div className="space-y-5 pb-1">
      <Tabs labels={['Progres & Nilai', 'Riwayat & Pembahasan']} current={tab} onChange={setTab} />
      {tab === 0 ? <Overview p={player} /> : <History p={player} />}
      <div className="flex flex-wrap justify-center gap-3">
        <Btn color="blue" onClick={() => open('learn')}>
          Latihan
        </Btn>
        <Btn color="orange" onClick={() => open('map')}>
          Pilih Misi <ChevronRight size={17} />
        </Btn>
      </div>
    </div>
  )
}

export function Ranking() {
  const { route, store, player, open } = useGame()
  const [tab, setTab] = useState(route.tab || 0)
  const list = scoreOrder(store.players, tab === 1)
  return (
    <div className="space-y-4 pb-1">
      <Tabs labels={['Total XP', 'Tantangan Waktu']} current={tab} onChange={setTab} />
      <p className="text-center">
        {tab ? 'Skor terbaik Tantangan Waktu' : 'Peringkat berdasarkan total XP'} pemain di perangkat ini.
      </p>
      <ol className="rank-list">
        {list.map((p, i) => (
          <li key={p.id} className={p.id === player.id ? 'active' : ''}>
            <b>{i + 1}</b>
            <Avatar player={p} />
            <div className="min-w-0">
              <b className="block truncate">{p.name}</b>
              <small>Level {levelInfo(p.xp).level}</small>
            </div>
            <strong>{tab ? `${fmt(p.best)} poin` : `${fmt(p.xp)} XP`}</strong>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Btn color="light" onClick={() => open('login')}>
          Tambah Pemain
        </Btn>
        <Btn color="purple" onClick={() => open('time')}>
          <Clock3 size={19} />
          Tantangan Waktu
        </Btn>
      </div>
    </div>
  )
}
