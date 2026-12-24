import { useState, type FormEvent } from 'react'
import { Check, Download, Info, Pencil, Plus, Trash2 } from 'lucide-react'
import { useGame } from './context'
import {
  conversion,
  fmt,
  readNumber,
  symbols,
  tiers,
  units,
  worlds,
  type Difficulty,
  type Question,
  type Tier,
  type World,
} from './math'
import { type Player } from './model'
import { History, Overview } from './Reports'
import { Btn, Steps, Tabs } from './ui'
import { downloadReport } from './pdf'
import { sound } from './sound'

function QuestionEditor() {
  const { store, setStore } = useGame()
  const [world, setWorld] = useState<World>(0)
  const [value, setValue] = useState('')
  const [from, setFrom] = useState('km')
  const [to, setTo] = useState('m')
  const [tier, setTier] = useState<Tier>(0)
  const [input, setInput] = useState(false)
  const [context, setContext] = useState('')
  const [notice, setNotice] = useState('')
  const [remove, setRemove] = useState<number | null>(null)
  const numeric = readNumber(value)
  const valid = numeric > 0 && numeric <= 1000000 && from !== to && Number(numeric.toFixed(3)) === numeric
  const preview: Question | null = valid
    ? {
        ...conversion(
          numeric,
          from,
          to,
          tier,
          context.trim() ? `${context.trim()} ${fmt(numeric)} ${from} = ... ${to}` : undefined,
          input
        ),
        custom: true,
      }
    : null
  const changeWorld = (w: World) => {
    setWorld(w)
    setFrom(symbols[w][0])
    setTo(symbols[w][3])
    setNotice('')
  }
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!preview) return
    if (store.custom.some((q) => q.ask === preview.ask)) return setNotice('Soal ini sudah ada di bank soal guru.')
    if (store.custom.length >= 80)
      return setNotice('Bank soal penuh. Hapus salah satu soal untuk menambah soal baru.')
    setStore((s) => ({ ...s, custom: [...s.custom, preview] }))
    setValue('')
    setContext('')
    setNotice('Soal tersimpan di Belajar > Soal Guru.')
    sound('hit')
  }
  const unitOptions = symbols[world].map((s) => (
    <option value={s} key={s}>
      {s} ({units[s].name})
    </option>
  ))
  return (
    <div className="space-y-5 fade-up">
      <h3>Buat Soal Konversi</h3>
      <p>Isi satuan dan bilangannya. Kunci jawaban dan langkah penyelesaian dihitung otomatis.</p>
      <form className="grid grid-cols-2 gap-3 sm:grid-cols-3" onSubmit={add}>
        <label>
          Materi
          <select value={world} onChange={(e) => changeWorld(+e.target.value as World)}>
            {worlds.map((w) => (
              <option value={w.id} key={w.id}>
                {w.topic}
              </option>
            ))}
          </select>
        </label>
        <label>
          Kesulitan
          <select value={tier} onChange={(e) => setTier(+e.target.value as Tier)}>
            {tiers.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Jenis soal
          <select value={input ? 'input' : 'choice'} onChange={(e) => setInput(e.target.value === 'input')}>
            <option value="choice">Pilihan ganda</option>
            <option value="input">Isian singkat</option>
          </select>
        </label>
        <label>
          Nilai asal
          <input
            inputMode="decimal"
            value={value}
            placeholder="Contoh: 2,5"
            maxLength={14}
            onChange={(e) => {
              setValue(e.target.value)
              setNotice('')
            }}
          />
        </label>
        <label>
          Satuan asal
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {unitOptions}
          </select>
        </label>
        <label>
          Satuan tujuan
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {unitOptions}
          </select>
        </label>
        <label className="col-span-full">
          Pengantar cerita (opsional)
          <input
            maxLength={150}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Contoh: Bantu ninja menghitung persediaan."
          />
        </label>
        {value && !valid && (
          <div className="info-line gold col-span-full" role="alert">
            {from === to
              ? 'Pilih dua satuan berbeda.'
              : 'Tulis bilangan positif hingga 1.000.000 dengan paling banyak tiga angka desimal.'}
          </div>
        )}
        {preview && (
          <div className="col-span-full grid gap-2 rounded-xl bg-blue-100 p-4">
            <b className="break-words">{preview.ask}</b>
            <span>
              Kunci jawaban:{' '}
              <b>
                {fmt(preview.answer)} {preview.unit}
              </b>
            </span>
            <Steps list={preview.steps} />
          </div>
        )}
        <div className="col-span-full flex flex-wrap items-center gap-3 pt-1 pb-2">
          <Btn type="submit" color="green" disabled={!valid}>
            <Plus size={19} />
            Simpan Soal
          </Btn>
          <span role="status">{notice}</span>
        </div>
      </form>
      <h4>Bank soal guru ({store.custom.length})</h4>
      {!store.custom.length && <p>Belum ada soal tambahan. Soal tersimpan akan tersedia di menu Belajar.</p>}
      {store.custom.map((q, i) => (
        <div
          key={q.ask}
          className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-200 pt-3"
        >
          <div className="min-w-0 flex-1 break-words">
            <b>{q.ask}</b>
            <small className="mt-1 block">
              {tiers[q.tier]} &middot; {fmt(q.answer)} {q.unit}
            </small>
          </div>
          {remove !== i ? (
            <Btn
              className="compact"
              color="light"
              aria-label={'Hapus soal ' + (i + 1)}
              onClick={() => setRemove(i)}
            >
              <Trash2 size={18} />
            </Btn>
          ) : (
            <>
              <Btn className="compact" color="light" onClick={() => setRemove(null)}>
                Batal
              </Btn>
              <Btn
                className="compact"
                color="red"
                onClick={() => {
                  setStore((s) => ({ ...s, custom: s.custom.filter((_, j) => i !== j) }))
                  setRemove(null)
                  setNotice('')
                }}
              >
                Hapus
              </Btn>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

function Mistakes({ p }: { p: Player }) {
  return (
    <div className="space-y-3 fade-up">
      <h3>Soal yang Sering Salah</h3>
      {!p.mistakes.length ? (
        <p>Belum ada jawaban salah untuk {p.name}.</p>
      ) : (
        p.mistakes.map((m) => (
          <div className="flex items-start justify-between gap-4 border-t border-blue-200 pt-3" key={m.question}>
            <div className="min-w-0 break-words">
              <b>{m.question}</b>
              <p>Kunci: {m.answer}</p>
            </div>
            <b className="shrink-0 text-red-700">{m.count}&times;</b>
          </div>
        ))
      )}
    </div>
  )
}

function DifficultySetting() {
  const { store, setStore } = useGame()
  return (
    <div className="space-y-4 fade-up">
      <h3>Tingkat Kesulitan</h3>
      <label>
        Tingkat untuk semua siswa di perangkat ini
        <select
          value={store.difficulty}
          onChange={(e) => {
            const next: Difficulty = e.target.value === 'auto' ? 'auto' : (+e.target.value as Tier)
            setStore((s) => ({ ...s, difficulty: next }))
          }}
        >
          <option value="auto">Otomatis (bertahap)</option>
          {tiers.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <div className="info-line">
        <Check size={20} />
        Tersimpan otomatis. Berlaku untuk latihan, kuis cepat, pertarungan, dan soal pendamping misi. Misi cerita,
        tantangan ons khusus, dan Bos Final mengikuti urutan materinya sendiri.
      </div>
      <div className="grid gap-2">
        <p>
          <b>Mudah:</b> konversi langsung dengan bilangan bulat.
        </p>
        <p>
          <b>Sedang:</b> desimal, satuan tambahan, serta hubungan kubik dan liter.
        </p>
        <p>
          <b>Sulit:</b> soal cerita dengan penjumlahan dan pengurangan.
        </p>
        <p>
          <b>HOTS:</b> analisis beberapa satuan dan pembagian dalam satu masalah.
        </p>
      </div>
    </div>
  )
}

export function Teacher() {
  const { store } = useGame()
  const [tab, setTab] = useState(0)
  const [selected, setSelected] = useState(store.active)
  const [pdf, setPdf] = useState('')
  const p = store.players.find((x) => x.id === selected)!
  async function save() {
    setPdf('Menyiapkan PDF...')
    try {
      await downloadReport(p)
      setPdf('Laporan PDF berhasil dibuat.')
    } catch {
      setPdf('PDF tidak dapat dibuat. Coba lagi di peramban lain.')
    }
  }
  return (
    <div className="space-y-5">
      <Tabs
        labels={[
          'Hasil Siswa',
          'Analisis Salah',
          <>
            <Pencil size={15} />
            Kelola Soal
          </>,
          'Kesulitan',
        ]}
        current={tab}
        onChange={setTab}
      />
      {tab < 2 && (
        <>
          <div className="info-line">
            <Info size={19} />
            Menampilkan profil lokal. Gunakan Masuk / Ganti Pemain di pengaturan untuk membuat profil setiap siswa.
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-36 grow">
              Pilih siswa
              <select
                value={selected}
                onChange={(e) => {
                  setSelected(e.target.value)
                  setPdf('')
                }}
              >
                {store.players.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                    {x.id === 'guest' ? ' (Tamu)' : ''}
                  </option>
                ))}
              </select>
            </label>
            <Btn className="mb-1" disabled={pdf === 'Menyiapkan PDF...'} color="green" onClick={save}>
              <Download size={18} />
              Unduh Laporan PDF
            </Btn>
          </div>
          {pdf && <small role="status">{pdf}</small>}
        </>
      )}
      {tab === 0 && (
        <>
          <Overview p={p} />
          <h3>Riwayat Permainan</h3>
          <History key={p.id} p={p} />
        </>
      )}
      {tab === 1 && <Mistakes p={p} />}
      {tab === 2 && <QuestionEditor />}
      {tab === 3 && <DifficultySetting />}
    </div>
  )
}
