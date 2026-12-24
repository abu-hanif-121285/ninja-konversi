import { useId } from 'react'
import { Plus } from 'lucide-react'
import { useGame } from './context'
import { art, heroArt, levelInfo, type Player } from './model'
import { fmt, worlds, type World } from './math'
import './home.css'

const modes = [
  [
    'learn',
    'book',
    'Belajar',
    'Materi & Simulasi\nKonversi Satuan',
    '#46ddff',
    '#007dff',
    '#0047c5',
    '#00277b',
    '#071c62',
  ],
  ['map', 'gamepad', 'Petualangan', 'Misi di 3 Wilayah', '#ffed54', '#ff9800', '#f05b00', '#a12700', '#771c06'],
  [
    'battle',
    'swords',
    'Pertarungan\nNinja',
    'Kalahkan Musuh\ndengan Matematika',
    '#ff9979',
    '#ff4a43',
    '#d81627',
    '#8a0319',
    '#610716',
  ],
  [
    'time',
    'clock',
    'Tantangan\nWaktu',
    'Kuis Cepat\nBerbatas Waktu',
    '#eba6ff',
    '#aa51ff',
    '#6d1dcc',
    '#380888',
    '#340968',
  ],
  [
    'evaluation',
    'cup',
    'Evaluasi',
    'Nilai, Progres &\nPembahasan',
    '#d0ff54',
    '#22d554',
    '#009739',
    '#00582a',
    '#003d22',
  ],
] as const

const shortcuts = [
  ['ranking', 'cup', 'Peringkat'],
  ['teacher', 'teacher', 'Mode Guru'],
  ['collection', 'chest', 'Koleksi\n& Reward'],
  ['guide', 'guide', 'Petunjuk'],
] as const

function ModeBezel({ index }: { index: number }) {
  const [id, , , , rim, top, middle, base, ink] = modes[index]
  const shape =
    'M36 4 H164 Q170 4 174 8 L193 26 Q197 30 197 37 V146 Q197 152 193 156 L176 171 Q172 175 166 175 H34 Q28 175 24 171 L7 156 Q3 152 3 146 V37 Q3 30 7 26 L26 8 Q30 4 36 4Z'
  return (
    <svg className="mode-bezel" viewBox="0 0 200 180" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'rim'} x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".17" stopColor={rim} />
          <stop offset=".72" stopColor={middle} />
          <stop offset=".98" stopColor={rim} />
        </linearGradient>
        <linearGradient id={id + 'fill'} x2=".15" y2="1">
          <stop stopColor={top} />
          <stop offset=".43" stopColor={middle} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={id + 'shine'} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".32" />
          <stop offset="1" stopColor="#fff" stopOpacity=".035" />
        </linearGradient>
      </defs>
      <path d={shape} fill={ink} stroke="#07143f" strokeWidth="5" transform="translate(0 2)" />
      <path d={shape} fill={`url(#${id}fill)`} stroke={`url(#${id}rim)`} strokeWidth="5" />
      <path d={shape} fill="none" stroke={ink} strokeWidth="2.5" transform="translate(3 3) scale(.97 .965)" />
      <path d={shape} fill="none" stroke={rim} strokeWidth="2" transform="translate(5 5) scale(.95 .94)" />
      <path
        d="M10 84 V40 Q10 34 14 30 L32 13 Q35 10 40 10 H160 Q165 10 168 13 L186 30 Q190 34 190 40 V71 Q91 63 10 84Z"
        fill={`url(#${id}shine)`}
      />
      <path d="M35 10 H165" stroke="white" strokeOpacity=".85" strokeWidth="2" />
    </svg>
  )
}

export function Avatar({ player }: { player: Player }) {
  return (
    <span className={'avatar hero-' + player.hero}>
      <span>
        <img src={art(heroArt(player))} alt="" draggable={false} />
      </span>
    </span>
  )
}

function ProfileHud() {
  const { player, open } = useGame()
  const { level, progress, total } = levelInfo(player.xp)
  return (
    <button
      className="hud-profile pop"
      onClick={() => open('profile')}
      aria-label={'Profil Ninja, ' + player.name}
    >
      <span className="profile-plate" />
      <strong className="hud-name">{player.name}</strong>
      <span className="level-ribbon">Level {level}</span>
      <span className="xp-pool">
        <i style={{ width: `${(progress / total) * 100}%` }} />
        <b>XP</b>{' '}
        <span>
          {fmt(progress)} / {fmt(total)}
        </span>
      </span>
      <Avatar player={player} />
    </button>
  )
}

function Currency({ kind }: { kind: 'coin' | 'star' }) {
  const { player, open } = useGame()
  const coin = kind === 'coin'
  return (
    <button
      className="currency pop"
      onClick={() => open('collection', { tab: coin ? 1 : 0 })}
      aria-label={coin ? 'Koin Ninja dan toko kostum' : 'Bintang Prestasi dan pencapaian'}
    >
      <img src={art(kind)} alt="" draggable={false} />
      <span>{fmt(coin ? player.coins : player.stars)}</span>
      <i>
        <Plus size="78%" strokeWidth={4.8} />
      </i>
    </button>
  )
}

export function MapMarker() {
  const id = useId()
  return (
    <svg className="map-marker" viewBox="0 0 54 79" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".3" y2="1">
          <stop stopColor="#ff4431" />
          <stop offset="1" stopColor="#c00009" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        stroke="#ffe669"
        strokeWidth="4"
        d="M27 75C22 67 3 40 3 27a24 24 0 0 1 48 0c0 13-19 40-24 48Z"
      />
      <circle cx="27" cy="27" r="10.5" fill="#ffe774" stroke="#860609" strokeWidth="2" />
      <path fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" d="M11 21Q14 11 24 10" />
    </svg>
  )
}

function Island({ id }: { id: World }) {
  const { open } = useGame()
  const details = [
    <>(km, hm, dam, m, dm, cm, mm)</>,
    <>
      (ton, kuintal, kg, hg, dag,
      <br />
      <em>ons</em>, g, dg, cg, mg)
    </>,
    <>
      (kL, hL, daL, L, dL, cL, mL)
      <br />
      &amp; hubungan dm&sup3;, cm&sup3;, m&sup3;
    </>,
  ]
  return (
    <button
      className={'island-link island-' + id}
      onClick={() => open('region', { world: id })}
      aria-label={'Pilih misi ' + worlds[id].name}
    >
      <img className="island-img" src={art('island-' + id)} alt="" draggable={false} />
      <span className="island-info">
        <span>
          Konversi Satuan {worlds[id].topic}
          <br />
          {details[id]}
        </span>
      </span>
      <span className="island-name">
        <MapMarker />
        {worlds[id].name}
      </span>
    </button>
  )
}

function RouteLights() {
  return (
    <svg className="route-lights" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(1105 0) scale(-1 1)' : 'translate(89 0) scale(.66 1)'}>
          <path d="M110 28H218C270 28 248 91 304 91H410" stroke="#ffb510" strokeWidth="13" fill="none" />
          <path
            d="M110 28H218C270 28 248 91 304 91H410"
            stroke="white"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="10 12"
          />
          <ellipse cx="229" cy="30" rx={i ? 16 : 23} ry="16" fill="#fff" stroke="#ffba00" strokeWidth="3" />
          <ellipse cx="290" cy="89" rx={i ? 16 : 23} ry="16" fill="#fff" stroke="#ffba00" strokeWidth="3" />
        </g>
      ))}
    </svg>
  )
}

export function Home() {
  const { open, player } = useGame()
  return (
    <main className="game-home">
      <div className="valley" />
      <div className="home-stage">
        <div className="petals" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47) % 99) + '%',
                animationDelay: -i * 2.37 + 's',
                animationDuration: 8 + (i % 6) + 's',
              }}
            />
          ))}
        </div>
        <img
          className={'hero-ninja character-' + player.hero}
          draggable={false}
          src={art(heroArt(player))}
          alt=""
        />
        <ProfileHud />
        <div className="hud-wallet">
          <Currency kind="coin" />
          <Currency kind="star" />
          <button className="settings-gear pop" aria-label="Pengaturan" onClick={() => open('settings')}>
            <img src={art('gear')} alt="" />
          </button>
        </div>
        <h1 className="title-logo">
          <img draggable={false} src={art('logo')} alt="Ninja Math Adventure" />
        </h1>
        <div className="slogan">
          <span>
            Jadilah Ninja Terhebat dengan
            <br />
            <b>Kekuatan Matematika!</b>
          </span>
        </div>
        <nav className="modes" aria-label="Mode permainan">
          {modes.map(([page, icon, title, description, , , , , ink], i) => (
            <button
              key={page}
              className={'mode-btn ' + page}
              style={{ '--ink': ink } as React.CSSProperties}
              onClick={() => open(page)}
            >
              <ModeBezel index={i} />
              <img src={art(icon)} alt="" draggable={false} />
              <strong>{title}</strong>
              <span>{description}</span>
            </button>
          ))}
        </nav>
        <nav className="shortcuts" aria-label="Menu lainnya">
          {shortcuts.map(([page, icon, title]) => (
            <button key={page} className={'shortcut pop ' + page} onClick={() => open(page)}>
              <img src={art(icon)} alt="" draggable={false} />
              <strong>{title}</strong>
            </button>
          ))}
        </nav>
        <button className="map-heading pop" onClick={() => open('map')}>
          <img src={art('shuriken')} alt="" />
          <img src={art('shuriken')} alt="" />
          <span>Peta Petualangan</span>
        </button>
        <button className="mission-sign pop" onClick={() => open('map')}>
          <span>
            Pilih Misi
            <br />
            Petualangan!
          </span>
        </button>
        <RouteLights />
        {worlds.map((w) => (
          <Island key={w.id} id={w.id} />
        ))}
        <button className="creator pop" onClick={() => open('credits')}>
          <span>
            Created by <strong>Wiyanto Abu Hanif</strong>
          </span>
        </button>
      </div>
    </main>
  )
}
