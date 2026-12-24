import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Gamepad2,
  Info,
  LockKeyhole,
  Maximize,
  Music,
  Play,
  Sparkles,
  Swords,
  UserRound,
  UserRoundPlus,
  Users,
  Volume2,
} from 'lucide-react'
import { Avatar } from './Home'
import { useGame } from './context'
import { fmt, onsSkills } from './math'
import { art, badges, heroArt, levelInfo, newPlayer, outfits, weapons, type Player } from './model'
import { sound } from './sound'
import { Btn, Coins, Identity, Tabs } from './ui'
import './profile.css'

export function Profile() {
  const { player, open } = useGame()
  return (
    <div className="space-y-5 pb-1">
      <Identity p={player} />
      <Coins p={player} />
      <div className="flex items-end justify-evenly gap-4">
        <img
          className="h-36 w-32 object-contain drop-shadow-lg"
          src={art(heroArt(player, true))}
          alt={player.hero ? 'Kira' : 'Ren'}
        />
        <div className="mb-2 grid gap-1 text-right">
          <h3>{player.hero ? 'Kira' : 'Ren'}</h3>
          <p>{outfits[player.outfit].name}</p>
          <p>{weapons[player.weapon].name}</p>
        </div>
      </div>
      {player.id === 'guest' && (
        <div className="info-line">
          <Info size={20} />
          Kamu bermain sebagai tamu. Pilih Masuk untuk membuat profil dengan namamu.
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Btn onClick={() => open('heroes')} color="blue">
          <UserRound size={18} />
          Pilih Ninja
        </Btn>
        <Btn color="purple" onClick={() => open('collection')}>
          <Award size={18} />
          Koleksi
        </Btn>
        <Btn color="green" className="col-span-2" onClick={() => open('evaluation')}>
          Lihat Progres &amp; Nilai <ArrowRight size={19} />
        </Btn>
        <Btn className="col-span-2" color="orange" onClick={() => open('login')}>
          <Users size={20} />
          {player.id === 'guest' ? 'Masuk / Ganti Pemain' : 'Ganti Pemain'}
        </Btn>
      </div>
    </div>
  )
}

export function Login() {
  const { store, setStore, player, open, home } = useGame()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const useProfile = (p: Player) => {
    setStore((s) => ({ ...s, active: p.id }))
    home()
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) return setError('Tulis nama panggilanmu dahulu.')
    const found = store.players.find((p) => p.name.toLowerCase() === clean.toLowerCase())
    if (found) return useProfile(found)
    const next = newPlayer(clean)
    setStore((s) => ({ ...s, players: [...s.players, next], active: next.id }))
    open('heroes')
  }
  return (
    <div className="space-y-4 pb-1">
      <p>Masuk dengan nama panggilan. Nama baru akan membuat profil di perangkat ini.</p>
      <form onSubmit={submit} className="grid gap-3">
        <label>
          Nama pemain
          <input
            type="text"
            placeholder="Tulis nama ninja"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            maxLength={16}
            autoComplete="off"
          />
        </label>
        {error && (
          <p className="text-red-700" role="alert">
            {error}
          </p>
        )}
        <Btn color="green" type="submit">
          <UserRoundPlus size={20} />
          Masuk
        </Btn>
      </form>
      {store.players.length > 1 && (
        <div className="pt-1">
          <h4 className="mb-3">Pemain di perangkat ini</h4>
          <div className="grid max-h-52 gap-2 overflow-auto px-1 py-1">
            {store.players
              .filter((p) => p.id !== 'guest')
              .map((p) => (
                <button className="player-choice" key={p.id} onClick={() => useProfile(p)}>
                  <Avatar player={p} />
                  <span className="min-w-0 flex-1 truncate text-left">{p.name}</span>
                  <small>Lv. {levelInfo(p.xp).level}</small>
                  {p.id === player.id ? <Check size={20} /> : <ChevronRight size={20} />}
                </button>
              ))}
          </div>
        </div>
      )}
      <Btn
        className="w-full"
        color="light"
        onClick={() => useProfile(store.players.find((p) => p.id === 'guest')!)}
      >
        Masuk sebagai Tamu
      </Btn>
    </div>
  )
}

export function Heroes() {
  const { player, updatePlayer, home } = useGame()
  const [hero, setHero] = useState(player.hero)
  return (
    <div className="space-y-5 pb-1 text-center">
      <h3>Pilih teman petualanganmu!</h3>
      <div className="grid grid-cols-2 gap-4">
        {([0, 1] as const).map((i) => (
          <button key={i} className="hero-choice" aria-pressed={i === hero} onClick={() => setHero(i)}>
            <img src={art(heroArt({ ...player, hero: i }))} alt="" />
            <strong>{i ? 'Kira' : 'Ren'}</strong>
            {hero === i && <Check className="choice-check" size={27} strokeWidth={3} />}
          </button>
        ))}
      </div>
      <p>Kedua ninja punya kemampuan yang sama. Kostum dan senjata bisa diganti di menu Koleksi &amp; Reward.</p>
      <Btn
        className="big"
        color="orange"
        onClick={() => {
          updatePlayer((p) => ({ ...p, hero }))
          sound('power')
          home()
        }}
      >
        <Play size={21} fill="white" />
        Gunakan Ninja
      </Btn>
    </div>
  )
}

function Badges() {
  const { player, begin } = useGame()
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3>Bintang Prestasi</h3>
        <b>
          {badges.filter((b) => b.test(player)).length} / {badges.length} lencana
        </b>
      </div>
      <p className="text-sm">
        Menang tanpa salah untuk meraih 3 bintang. Menang setelah mencoba lagi memberi 1 bintang. Perbaiki rekor
        misi untuk melengkapi bintangnya.
      </p>
      <div className="achievements">
        {badges.map((b) => {
          const owned = b.test(player)
          return (
            <div key={b.name} className={owned ? 'earned' : ''}>
              <img src={art(b.icon)} alt="" />
              <span>
                <b>{b.name}</b>
                <small>{b.text}</small>
              </span>
              {owned ? <Check color="#14803f" /> : <LockKeyhole size={17} />}
            </div>
          )
        })}
      </div>
      <div className="ons-skills">
        <h4>Master Ons: {player.onsSkills.length} / 4</h4>
        <div className="my-3 flex flex-wrap gap-3">
          {onsSkills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 font-extrabold">
              {player.onsSkills.includes(s) ? <Check color="#14803f" size={18} /> : <LockKeyhole size={14} />}
              {s.replace('-', ' ke ')}
            </span>
          ))}
        </div>
        <Btn
          className="compact"
          color="orange"
          onClick={() => begin({ mode: 'training', world: 1, focus: 'ons' })}
        >
          Latihan Khusus Ons
        </Btn>
      </div>
    </div>
  )
}

function Shop({ isWeapon }: { isWeapon: boolean }) {
  const { player, updatePlayer } = useGame()
  const [note, setNote] = useState('')
  const items = isWeapon ? weapons : outfits
  const ownedKey = isWeapon ? 'weapons' : 'outfits'
  const selectedKey = isWeapon ? 'weapon' : 'outfit'
  function equip(i: number) {
    const price = player[ownedKey].includes(i) ? 0 : items[i].cost
    if (player.coins < price) {
      setNote(`Kumpulkan ${fmt(price - player.coins)} koin lagi.`)
      return
    }
    updatePlayer((p) => ({
      ...p,
      [selectedKey]: i,
      [ownedKey]: price ? [...p[ownedKey], i] : p[ownedKey],
      coins: p.coins - price,
    }))
    setNote(`${items[i].name} ${price ? 'dibeli dan ' : ''}dipakai!`)
    sound(price ? 'buy' : 'power')
  }
  return (
    <div className="space-y-4 pb-1">
      <h3>{isWeapon ? 'Senjata Ninja' : 'Kostum Ninja'}</h3>
      <p>
        {isWeapon
          ? 'Pilih senjata untuk mengubah jurus dan efek seranganmu di arena.'
          : 'Kostum baru akan terlihat di beranda, profil, dan arena.'}{' '}
        Menangkan misi untuk mengumpulkan Koin Ninja.
      </p>
      <div className={'shop-grid ' + (isWeapon ? 'weapons' : '')}>
        {items.map((item, i) => {
          const owned = player[ownedKey].includes(i),
            used = player[selectedKey] === i
          return (
            <div key={item.name} className={used ? 'equipped' : ''}>
              <img src={art(isWeapon ? weapons[i].art : heroArt({ ...player, outfit: i }, true))} alt="" />
              <h4>{item.name}</h4>
              <Btn
                className="compact w-full"
                aria-label={`${used ? 'Dipakai' : owned ? 'Pakai' : 'Beli'} ${item.name}`}
                color={used ? 'green' : owned ? 'blue' : 'orange'}
                disabled={used}
                onClick={() => equip(i)}
              >
                {used ? (
                  <>
                    <Check size={18} />
                    Dipakai
                  </>
                ) : owned ? (
                  'Pakai'
                ) : (
                  <>
                    Beli <img className="size-5" src={art('coin')} alt="koin" />
                    {item.cost}
                  </>
                )}
              </Btn>
            </div>
          )
        })}
      </div>
      {note && (
        <div role="status" className="info-line justify-center">
          {note}
        </div>
      )}
    </div>
  )
}

export function Collection() {
  const { route, player } = useGame()
  const [tab, setTab] = useState(route.tab || 0)
  return (
    <div className="space-y-5">
      <Coins p={player} />
      <Tabs current={tab} onChange={setTab} labels={['Lencana', 'Kostum', 'Senjata']} />
      {tab === 0 ? <Badges /> : <Shop key={tab} isWeapon={tab === 2} />}
    </div>
  )
}

export function Settings() {
  const { open, store, setStore } = useGame()
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  const [offline, setOffline] = useState(!!navigator.serviceWorker?.controller || location.protocol === 'file:')
  const [error, setError] = useState(false)
  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement)
    const onlineReady = () => setOffline(!!navigator.serviceWorker?.controller)
    document.addEventListener('fullscreenchange', update)
    navigator.serviceWorker?.addEventListener('controllerchange', onlineReady)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      navigator.serviceWorker?.removeEventListener('controllerchange', onlineReady)
    }
  }, [])
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreen(!!document.fullscreenElement)
    } catch {
      setError(true)
    }
  }
  return (
    <div className="space-y-4 pb-1">
      <div>
        {(
          [
            ['music', 'Musik latar', Music],
            ['effects', 'Efek suara', Volume2],
            ['motion', 'Animasi', Sparkles],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            aria-label={label}
            role="switch"
            aria-checked={store[key]}
            className="toggle-line"
            onClick={() => setStore((s) => ({ ...s, [key]: !s[key] }))}
          >
            <Icon size={21} />
            <b>{label}</b>
            <i />
            <span>{store[key] ? 'Aktif' : 'Mati'}</span>
          </button>
        ))}
        {document.fullscreenEnabled && (
          <button
            aria-label="Layar penuh"
            className="toggle-line"
            onClick={toggleFull}
            aria-checked={fullscreen}
            role="switch"
          >
            <Maximize size={21} />
            <b>Layar penuh</b>
            <i />
            <span>{fullscreen ? 'Aktif' : 'Mati'}</span>
          </button>
        )}
      </div>
      {error && <p>Layar penuh tidak tersedia di peramban ini.</p>}
      {offline && (
        <div className="flex items-center justify-center gap-2 text-sm text-emerald-800">
          <Check size={18} />
          Siap dimainkan tanpa internet.
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Btn className="col-span-2" color="orange" onClick={() => open('login')}>
          <Users size={20} />
          Masuk / Ganti Pemain
        </Btn>
        <Btn color="light" onClick={() => open('guide')}>
          <CircleHelp size={18} />
          Petunjuk
        </Btn>
        <Btn color="light" onClick={() => open('credits')}>
          <Info size={18} />
          Kredit
        </Btn>
      </div>
    </div>
  )
}

export function Credits() {
  return (
    <div className="space-y-5 pb-1 text-center">
      <img className="mx-auto w-5/6" src={art('logo')} alt="Ninja Math Adventure" />
      <h3>Created by Wiyanto Abu Hanif</h3>
      <p>Jadilah Ninja Terhebat dengan Kekuatan Matematika!</p>
      <div className="info-line justify-center">
        Game edukasi konversi satuan untuk kelas 6 SD. Dibangun dengan React, Phaser, dan jsPDF. Musik dibuat
        dengan Web Audio.
      </div>
    </div>
  )
}

export function Guide() {
  const { open } = useGame()
  const guide = [
    [
      'Mulai sebagai ninja',
      'Saat pertama dibuka, kamu bermain sebagai tamu dengan bekal 250 koin dan 40 XP. Ketuk foto ninja untuk masuk dengan nama, memilih ninja, atau melihat progres.',
    ],
    [
      'Belajar dan latihan',
      'Pilih materi, lalu ketuk satuan asal dan tujuan pada tangga. Pilih Mulai Simulasi untuk melihat langkahnya. Latihan berisi 5 soal tanpa batas waktu. Dapatkan Master Ons dengan menguasai 4 arah konversi khusus.',
    ],
    [
      'Petualangan dan Bos Final',
      'Ketuk pulau untuk memilih wilayah. Selesaikan 10 level di tiap wilayah. Jika salah, baca pembahasan dan coba lagi. Level 10 dijaga bos. Buka Bos Final dari Peta Petualangan untuk menantang Raja Kegelapan dengan 15 soal.',
    ],
    [
      'Pertarungan Ninja',
      'Kamu menghadapi 5 penjaga dan 1 bos dengan 3 nyawa. Jawaban benar membuat ninja menyerang. Jika energimu penuh, aktifkan perisai sebelum menjawab untuk menahan satu serangan balik.',
    ],
    [
      'Tantangan Waktu',
      'Pilih durasi 15, 20, atau 30 detik. Jawaban benar memberi 100 poin ditambah 2 poin per detik penuh yang tersisa. Kamu bisa membaca pembahasan sebelum waktu soal selanjutnya dimulai.',
    ],
    [
      'Cara menjawab dan mendapatkan hadiah',
      'Ketuk pilihan, atau ketik angka tanpa satuan. Gunakan koma untuk desimal, misalnya 2,5. Untuk ribuan, ketik 5000 atau 5.000. Capai 60% benar untuk menang di latihan atau Tantangan Waktu. Setiap 100 XP menambah satu level. Gunakan koin untuk membeli kostum dan senjata.',
    ],
    [
      'Progres dan guru',
      'Evaluasi menyimpan nilai dan 50 sesi terakhir tiap pemain. Setelah jawaban pertama, sesi yang terputus akan dilanjutkan saat game dibuka lagi. Guru bisa melihat hasil, membuat latihan, dan mengunduh PDF. Profil, peringkat, dan soal guru hanya disimpan di peramban ini. Jangan hapus data situs jika ingin mempertahankan progres.',
    ],
  ]
  return (
    <div className="space-y-4 pb-1">
      <div className="scroll-list">
        {guide.map(([t, d], i) => (
          <details className="fold" key={t} open={i === 0}>
            <summary>{t}</summary>
            <p>{d}</p>
          </details>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Btn onClick={() => open('learn')}>
          <BookOpen size={18} />
          Belajar
        </Btn>
        <Btn color="orange" onClick={() => open('map')}>
          <Gamepad2 size={19} />
          Peta
        </Btn>
        <Btn color="red" onClick={() => open('battle')}>
          <Swords size={18} />
          Bertarung
        </Btn>
      </div>
    </div>
  )
}
