export type World = 0 | 1 | 2
export type Tier = 0 | 1 | 2 | 3
export type Difficulty = Tier | 'auto'
export const tiers = ['Mudah', 'Sedang', 'Sulit', 'HOTS'] as const
export const worlds = [
  {
    id: 0,
    name: 'Hutan Jarak',
    topic: 'Jarak',
    boss: 'Raja Jarak',
    intro: 'Seberangi jembatan dan temukan kuil bambu.',
  },
  {
    id: 1,
    name: 'Pegunungan Berat',
    topic: 'Berat',
    boss: 'Monster Berat',
    intro: 'Angkat batu dan buka gerbang gunung.',
  },
  {
    id: 2,
    name: 'Lembah Volume',
    topic: 'Volume',
    boss: 'Naga Volume',
    intro: 'Alirkan air ke desa dan hidupkan kincir.',
  },
] as const

export const cube = ['m\u00b3', 'dm\u00b3', 'cm\u00b3']
export const ladders = [
  ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
  ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
  ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL'],
]
export const symbols = [ladders[0], [...ladders[1], 'ons', 'kuintal', 'ton'], [...ladders[2], ...cube]]
const prefix = ['Kilo', 'Hekto', 'Deka', '', 'Desi', 'Senti', 'Mili']
const bases = ['meter', 'gram', 'liter']

export interface Unit {
  world: World
  power: number
  name: string
  extra?: boolean
}
// All units are powers of ten relative to a meter, a gram or a liter.
export const units: Record<string, Unit> = {
  ons: { world: 1, power: 2, name: 'Ons', extra: true },
  kuintal: { world: 1, power: 5, name: 'Kuintal', extra: true },
  ton: { world: 1, power: 6, name: 'Ton', extra: true },
  [cube[0]]: { world: 2, power: 3, name: 'Meter kubik', extra: true },
  [cube[1]]: { world: 2, power: 0, name: 'Desimeter kubik', extra: true },
  [cube[2]]: { world: 2, power: -3, name: 'Sentimeter kubik', extra: true },
}
for (const { id } of worlds) {
  ladders[id].forEach((symbol, i) => {
    const name = prefix[i] + bases[id]
    units[symbol] = { world: id, power: 3 - i, name: name[0].toUpperCase() + name.slice(1) }
  })
}

const formatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 12 })
export const fmt = (n: number) => formatter.format(n)
export const pick = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rand(0, i)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function readNumber(raw: string) {
  let str = raw.trim()
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(str)) str = str.replace(/\./g, '')
  if (!/^\d+([,.]\d+)?$/.test(str)) return NaN
  return Number(str.replace(',', '.'))
}

// Shift the decimal exponent directly, including inputs such as 0.00001.
export function convert(value: number, from: string, to: string) {
  if (!Number.isFinite(value) || units[from].world !== units[to].world)
    throw new Error('Satuan atau angka tidak sesuai')
  const [mantissa, exp = '0'] = String(value).split('e')
  return Number(`${mantissa}e${Number(exp) + units[from].power - units[to].power}`)
}

export const facts = [
  ['1 km = 1.000 m', '1 m = 100 cm', '1 m = 1.000 mm', '1 cm = 10 mm'],
  [
    '1 ton = 1.000 kg',
    '1 kuintal = 100 kg',
    '1 ton = 10 kuintal',
    '1 kg = 10 ons',
    '1 ons = 100 gram',
    '1 ons = 0,1 kg',
    '1 kg = 1.000 gram',
    '1 hg = 100 gram',
    '1 ons = 1 hg',
  ],
  ['1 L = 1.000 mL', '1 dm\u00b3 = 1 liter', '1 cm\u00b3 = 1 mL', '1 m\u00b3 = 1.000 liter'],
]
export type Measure = [number, string]
export type Example = [number, string, string]
export const examples: Example[][] = [
  [
    [2, 'km', 'm'],
    [5, 'm', 'cm'],
    [3000, 'mm', 'm'],
    [750, 'cm', 'm'],
  ],
  [
    [2, 'kg', 'g'],
    [5000, 'g', 'kg'],
    [3, 'kg', 'ons'],
    [5, 'ons', 'g'],
    [2.5, 'kg', 'ons'],
    [7, 'ons', 'g'],
    [1, 'kuintal', 'g'],
    [2, 'ton', 'kg'],
    [5, 'ons', 'kg'],
    [2, 'kuintal', 'kg'],
  ],
  [
    [2, 'L', 'mL'],
    [5000, 'mL', 'L'],
    [3, 'kL', 'L'],
    [1, cube[1], 'L'],
    [1, cube[2], 'mL'],
    [1, cube[0], 'L'],
  ],
]
const measure = (v: number, symbol: string) => `${fmt(v)} ${symbol}`
export function explain(value: number, from: string, to: string) {
  const start = units[from],
    end = units[to]
  const direction = start.power - end.power
  const distance = Math.abs(direction)
  const factor = fmt(10 ** distance)
  const steps: string[] = []
  if (from === to) return [`Satuannya sudah sama: ${measure(value, to)}.`]
  if (from === 'ons' || to === 'ons') steps.push('Di Indonesia, 1 ons = 100 gram = 1 hg. Jadi 1 kg = 10 ons.')
  if (from === 'ton' || to === 'ton') steps.push('1 ton = 10 kuintal = 1.000 kg.')
  else if (from === 'kuintal' || to === 'kuintal') steps.push('1 kuintal = 100 kg = 100.000 gram.')
  if (cube.includes(from) || cube.includes(to))
    steps.push('1 m\u00b3 = 1.000 L, 1 dm\u00b3 = 1 L, dan 1 cm\u00b3 = 1 mL.')
  if (!distance) return [...steps, `Nilainya setara. ${measure(value, from)} = ${measure(value, to)}.`]
  if (start.extra || end.extra) {
    const big = direction > 0 ? from : to
    const small = direction > 0 ? to : from
    steps.push(`Karena 1 ${big} = ${factor} ${small}, ${direction > 0 ? 'kalikan' : 'bagi'} dengan ${factor}.`)
  } else {
    const fromIdx = 3 - start.power
    const path = Array.from(
      { length: distance + 1 },
      (_, i) => ladders[start.world][fromIdx + i * Math.sign(direction)]
    )
    steps.push(`${path.join(' \u2192 ')}. ${direction > 0 ? 'Turun' : 'Naik'} ${distance} tingkat.`)
    steps.push(
      `Setiap tingkat ${direction > 0 ? 'dikali' : 'dibagi'} 10. Jadi, ${direction > 0 ? 'kalikan' : 'bagi'} dengan ${factor}.`
    )
  }
  steps.push(
    `${fmt(value)} ${direction > 0 ? '\u00d7' : '\u00f7'} ${factor} = ${fmt(convert(value, from, to))}. Jadi, ${measure(value, from)} = ${measure(convert(value, from, to), to)}.`
  )
  return steps
}

export interface Question {
  ask: string
  world: World
  tier: Tier
  input: boolean
  ons: boolean
  skill?: string
  story: boolean
  answer: number
  unit: string
  steps: string[]
  custom?: boolean
}
export function conversion(
  value: number,
  from: string,
  to: string,
  tier: Tier = 0,
  ask?: string,
  input = false
): Question {
  const ons = from === 'ons' || to === 'ons'
  return {
    ask: ask || `${measure(value, from)} = ... ${to}`,
    world: units[from].world,
    tier,
    input,
    ons,
    story: !!ask,
    skill: ons ? `${from}-${to}` : undefined,
    answer: convert(value, from, to),
    unit: to,
    steps: explain(value, from, to),
  }
}

function story(
  ask: string,
  a: Measure,
  op: '+' | '-',
  b: Measure,
  unit: string,
  tier: Tier = 2,
  input = false,
  groups = 1
): Question {
  const left = convert(...a, unit),
    right = convert(...b, unit)
  const sum = Number((op === '+' ? left + right : left - right).toFixed(10))
  const steps = [`Samakan kedua satuan ke ${units[unit].name.toLowerCase()} (${unit}).`]
  for (const [v, u] of [a, b]) if (u !== unit) steps.push(...explain(v, u, unit))
  steps.push(`${fmt(left)} ${op} ${fmt(right)} = ${measure(sum, unit)}.`)
  const answer = Number((sum / groups).toFixed(10))
  if (groups > 1) steps.push(`Bagi rata: ${fmt(sum)} \u00f7 ${groups} = ${measure(answer, unit)} per bagian.`)
  return {
    ask,
    world: units[unit].world,
    tier,
    input,
    ons: [a[1], b[1], unit].includes('ons'),
    story: true,
    answer,
    unit,
    steps,
  }
}

export function options(q: Question) {
  const n = q.answer
  const candidates = shuffle([n * 10, n / 10, n * 2, n / 2, n * 100, n + Math.max(1, Math.floor(n / 10))])
  const all = [n]
  for (const v of candidates) {
    const num = Number(v.toPrecision(12))
    if (num <= 0 || all.some((x) => fmt(num) === fmt(x))) continue
    all.push(num)
    if (all.length === 4) break
  }
  return shuffle(all)
}

export const missions: { name: string; q: Question; success: string }[][] = [
  [
    {
      name: 'Jembatan Bambu',
      q: conversion(
        5,
        'km',
        'm',
        0,
        'Ninja harus menyeberangi jembatan sepanjang 5 km. Berapa meter panjang jembatan itu?'
      ),
      success: 'Kamu berhasil menyeberangi jembatan bambu!',
    },
    { name: 'Jejak Kaki', q: conversion(4, 'km', 'm'), success: 'Kamu menemukan jejak musuh.' },
    {
      name: 'Tali Ninja',
      q: conversion(
        5,
        'm',
        'cm',
        0,
        'Ninja perlu tali 5 m untuk memanjat. Berapa sentimeter panjang tali itu?',
        true
      ),
      success: 'Kamu memanjat pohon dengan tali ninja.',
    },
    { name: 'Pohon Raksasa', q: conversion(3000, 'mm', 'm', 1), success: 'Kamu melompati akar raksasa.' },
    {
      name: 'Jalan Sekolah',
      q: conversion(2.5, 'km', 'm', 1, 'Jarak rumah ke sekolah 2,5 km. Berapa meter jarak tersebut?'),
      success: 'Jalan menuju sekolah sudah aman.',
    },
    {
      name: 'Kunci Gerbang',
      q: conversion(750, 'cm', 'm', 1, undefined, true),
      success: 'Kunci gerbang hutan ditemukan.',
    },
    {
      name: 'Kuil Tersembunyi',
      q: story(
        'Menuju kuil, ninja berlari 1,5 km lalu 250 m. Berapa meter jarak seluruhnya?',
        [1.5, 'km'],
        '+',
        [250, 'm'],
        'm'
      ),
      success: 'Kamu menemukan kuil!',
    },
    {
      name: 'Terowongan',
      q: story(
        'Terowongan panjangnya 8 hm. Ninja telah melewati 21 dam. Berapa meter lagi sampai ke ujung?',
        [8, 'hm'],
        '-',
        [21, 'dam'],
        'm',
        2,
        true
      ),
      success: 'Kamu lolos dari terowongan!',
    },
    {
      name: 'Bambu Ajaib',
      q: story(
        'Bambu 4 m dipotong 60 cm. Sisanya dibagi rata menjadi 4 tongkat. Berapa cm panjang setiap tongkat?',
        [4, 'm'],
        '-',
        [60, 'cm'],
        'cm',
        3,
        true,
        4
      ),
      success: 'Empat tongkat ajaib siap digunakan.',
    },
    {
      name: 'Raja Jarak',
      q: story(
        'Lintasan 2 km 400 m dibagi rata menjadi 3 tahap. Berapa meter panjang tiap tahap?',
        [2, 'km'],
        '+',
        [400, 'm'],
        'm',
        3,
        false,
        3
      ),
      success: 'Hutan kembali damai.',
    },
  ],
  [
    {
      name: 'Batu Penjaga',
      q: conversion(3, 'kg', 'g', 0, 'Ninja harus mengangkat batu seberat 3 kg. Berapa gram berat batu itu?'),
      success: 'Batu berhasil diangkat!',
    },
    {
      name: 'Persediaan Desa',
      q: conversion(
        20,
        'ons',
        'g',
        0,
        'Kumpulkan 20 ons persediaan makanan. Berapa gram yang harus dibawa ninja?'
      ),
      success: 'Persediaan makanan terkumpul!',
    },
    {
      name: 'Gerbang Gunung',
      q: conversion(
        2,
        'kuintal',
        'kg',
        0,
        'Untuk membuka gerbang, pindahkan batu 2 kuintal. Berapa kilogram beratnya?',
        true
      ),
      success: 'Gerbang gunung terbuka!',
    },
    {
      name: 'Beras Ayah',
      q: conversion(15, 'ons', 'g', 1, 'Ayah membeli 15 ons beras. Berapa gram berat beras tersebut?'),
      success: 'Persediaan beras aman.',
    },
    {
      name: 'Pasar Gunung',
      q: conversion(2.5, 'kg', 'ons', 1, 'Ibu membeli 2,5 kg telur. Berapa ons berat telur tersebut?', true),
      success: 'Telur berhasil diantar.',
    },
    {
      name: 'Truk Perbekalan',
      q: conversion(
        2,
        'ton',
        'kg',
        1,
        'Sebuah truk membawa barang seberat 2 ton. Berapa kilogram berat barang tersebut?'
      ),
      success: 'Truk perbekalan bisa melanjutkan perjalanan.',
    },
    {
      name: 'Dapur Ninja',
      q: story(
        'Ibu membeli 2 kg gula dan 500 gram tepung. Berapa gram total berat belanjaan ibu?',
        [2, 'kg'],
        '+',
        [500, 'g'],
        'g'
      ),
      success: 'Dapur ninja sudah siap.',
    },
    {
      name: 'Pedagang Beras',
      q: story(
        'Seorang pedagang memiliki 5 kg beras. Beras terjual 20 ons. Berapa kilogram beras yang tersisa?',
        [5, 'kg'],
        '-',
        [20, 'ons'],
        'kg',
        2,
        true
      ),
      success: 'Pedagang membagikan petunjuk rahasia.',
    },
    {
      name: 'Paket Rahasia',
      q: story(
        'Ada 1 kuintal buah. Sebanyak 150 ons dibagikan. Sisanya diangkut 5 ninja sama rata. Berapa kg bawaan tiap ninja?',
        [1, 'kuintal'],
        '-',
        [150, 'ons'],
        'kg',
        3,
        true,
        5
      ),
      success: 'Puncak gunung sudah dekat.',
    },
    {
      name: 'Monster Berat',
      q: story(
        'Gudang berisi 1,5 ton beras dan 5 kuintal gandum. Semua dimuat rata ke 4 kereta. Berapa kg tiap kereta?',
        [1.5, 'ton'],
        '+',
        [5, 'kuintal'],
        'kg',
        3,
        false,
        4
      ),
      success: 'Gunung kembali aman.',
    },
  ],
  [
    {
      name: 'Tangki Air',
      q: conversion(2, 'L', 'mL', 0, 'Isi tangki dengan 2 liter air. Berapa mililiter air yang dibutuhkan?'),
      success: 'Tangki penuh! Kamu bisa melanjutkan perjalanan.',
    },
    { name: 'Air Mata Naga', q: conversion(3, 'L', 'mL'), success: 'Air mata naga sudah terkumpul.' },
    { name: 'Mata Air', q: conversion(3, 'kL', 'L', 0, undefined, true), success: 'Mata air mengalir lagi.' },
    { name: 'Ramuan Rahasia', q: conversion(4500, 'mL', 'L', 1), success: 'Ramuan rahasia berhasil dibuat.' },
    {
      name: 'Kubus Ajaib',
      q: conversion(
        18,
        cube[1],
        'L',
        1,
        'Kubus ajaib berisi air sebanyak 18 dm\u00b3. Berapa liter isinya?',
        true
      ),
      success: 'Kubus menyala terang.',
    },
    { name: 'Botol Kristal', q: conversion(750, cube[2], 'mL', 1), success: 'Kristal air sudah pulih.' },
    {
      name: 'Bak Desa',
      q: story(
        'Sebuah bak berisi 5 liter air. Kemudian ditambahkan 2.000 mL air. Berapa mililiter jumlah air sekarang?',
        [5, 'L'],
        '+',
        [2000, 'mL'],
        'mL'
      ),
      success: 'Bak desa sudah penuh.',
    },
    {
      name: 'Air Terjun',
      q: conversion(
        2.75,
        cube[0],
        'L',
        2,
        'Air terjun mengisi kolam sebanyak 2,75 m\u00b3. Berapa liter air itu?',
        true
      ),
      success: 'Air terjun menggerakkan kincir.',
    },
    {
      name: 'Kolam Kuil',
      q: story(
        'Kolam berisi 1 m\u00b3 air. Sebanyak 250 L diambil. Sisanya dibagi rata ke 5 tangki. Berapa liter per tangki?',
        [1, cube[0]],
        '-',
        [250, 'L'],
        'L',
        3,
        true,
        5
      ),
      success: 'Semua tangki kuil terisi.',
    },
    {
      name: 'Naga Volume',
      q: story(
        'Ada 4,5 L ramuan dan 1.500 mL air. Campuran dibagi ke 8 botol sama rata. Berapa mL isi setiap botol?',
        [4.5, 'L'],
        '+',
        [1500, 'mL'],
        'mL',
        3,
        false,
        8
      ),
      success: 'Air kembali mengalir ke desa!',
    },
  ],
]

const basic: Example[][] = [
  [
    [4, 'km', 'm'],
    [750, 'cm', 'm'],
    [5, 'm', 'cm'],
    [3, 'hm', 'dam'],
    [3000, 'mm', 'm'],
    [80, 'dm', 'm'],
  ],
  [
    [5, 'kg', 'g'],
    [7000, 'g', 'kg'],
    [3, 'kg', 'ons'],
    [5, 'ons', 'g'],
    [2500, 'g', 'ons'],
    [4, 'kg', 'ons'],
    [2, 'kuintal', 'kg'],
    [3, 'ton', 'kg'],
  ],
  [
    [3, 'L', 'mL'],
    [4500, 'mL', 'L'],
    [5, 'kL', 'L'],
    [2, 'L', 'dL'],
    [7, 'hL', 'daL'],
    [40, 'cL', 'dL'],
  ],
]
const medium: Example[][] = [
  [
    [2.5, 'km', 'm'],
    [3.4, 'dam', 'dm'],
    [720, 'm', 'hm'],
    [750, 'cm', 'm'],
    [17, 'dm', 'm'],
    [3.6, 'm', 'mm'],
  ],
  [
    [2.5, 'kg', 'ons'],
    [4500, 'g', 'kg'],
    [2500, 'g', 'ons'],
    [2.2, 'ton', 'kuintal'],
    [45, 'ons', 'kg'],
    [34, 'dag', 'dg'],
    [120, 'cg', 'mg'],
    [5, 'hg', 'g'],
  ],
  [
    [4.5, 'L', 'mL'],
    [4500, 'mL', 'L'],
    [3.5, 'kL', 'L'],
    [1.5, cube[0], 'L'],
    [250, cube[2], 'mL'],
    [5, cube[1], 'L'],
  ],
]

function analysisQuestion(world: World, tier: Tier, input: boolean, ons: boolean) {
  const a = rand(3, 9),
    b = rand(1, 5),
    hard = tier === 3
  const groups = pick([2, 4, 5])
  if (world === 0) {
    if (hard)
      return story(
        `Dari jalur ${a} km, ${b * 150} m sudah dilalui. Sisanya ditempuh dalam ${groups} tahap sama panjang. Berapa meter tiap tahap?`,
        [a, 'km'],
        '-',
        [b * 150, 'm'],
        'm',
        tier,
        input,
        groups
      )
    if (b % 2)
      return story(
        `Ninja berlari ${fmt(a + 0.5)} km lalu berjalan ${b * 90} m. Berapa meter seluruh jaraknya?`,
        [a + 0.5, 'km'],
        '+',
        [b * 90, 'm'],
        'm',
        tier,
        input
      )
    return story(
      `Tali ${a} m dipotong ${b * 30} cm. Berapa cm panjang tali yang tersisa?`,
      [a, 'm'],
      '-',
      [b * 30, 'cm'],
      'cm',
      tier,
      input
    )
  }
  if (world === 1) {
    if (!ons && b % 2) {
      if (hard)
        return story(
          `Dari ${a} ton beras, ${b} kuintal dijual. Sisanya dibagi rata ke ${groups} desa. Berapa kg beras untuk tiap desa?`,
          [a, 'ton'],
          '-',
          [b, 'kuintal'],
          'kg',
          tier,
          input,
          groups
        )
      return story(
        `Ninja membawa ${a} kg gula dan ${b * 150} gram tepung. Berapa gram berat bawaannya?`,
        [a, 'kg'],
        '+',
        [b * 150, 'g'],
        'g',
        tier,
        input
      )
    }
    if (hard)
      return story(
        `Ninja mencampur ${a} kg kacang dengan ${b * 3} ons beras. Campuran dibagi rata ke ${groups} kantong. Berapa gram isi tiap kantong?`,
        [a, 'kg'],
        '+',
        [b * 3, 'ons'],
        'g',
        tier,
        input,
        groups
      )
    return story(
      `Persediaan beras ${a} kg. Sebanyak ${b * 4} ons dimasak. Berapa kilogram sisa beras?`,
      [a, 'kg'],
      '-',
      [b * 4, 'ons'],
      'kg',
      tier,
      input
    )
  }
  if (hard)
    return story(
      `Tangki berisi ${a} m\u00b3 air. Setelah ${b * 110} L terpakai, sisanya dibagi rata ke ${groups} bak. Berapa liter air per bak?`,
      [a, cube[0]],
      '-',
      [b * 110, 'L'],
      'L',
      tier,
      input,
      groups
    )
  if (b % 2)
    return story(
      `Ada ${fmt(a + 0.5)} liter jus dan ${b * 120} mL air. Berapa mL jika dicampur?`,
      [a + 0.5, 'L'],
      '+',
      [b * 120, 'mL'],
      'mL',
      tier,
      input
    )
  return story(
    `Kendi berisi ${a} liter air, lalu ${b * 180} mL dituang ke gelas. Berapa mL sisanya?`,
    [a, 'L'],
    '-',
    [b * 180, 'mL'],
    'mL',
    tier,
    input
  )
}

export const onsSkills = ['kg-ons', 'ons-g', 'g-ons', 'ons-kg']
export function randomQuestion(world: World, tier: Tier, input = false, focus = ''): Question {
  if (focus && focus !== 'ons') {
    const [from, to] = focus.split('-')
    const n =
      from === 'g'
        ? rand(3, 55) * 100
        : from === 'ons'
          ? rand(2, 14) * (to === 'kg' ? 5 : 2)
          : rand(1, 12) + (tier && from === 'kg' ? 0.5 : 0)
    return conversion(n, from, to, tier, undefined, input)
  }
  if (tier >= 2) return analysisQuestion(world, tier, input, focus === 'ons')
  if (focus === 'ons') return randomQuestion(1, tier, input, pick(tier ? onsSkills : onsSkills.slice(0, 3)))
  const pool = (tier ? medium : basic)[world].filter(([n, f, t]) => tier || Number.isInteger(convert(n, f, t)))
  const [n, from, to] = pick(pool)
  const d = units[from].power - units[to].power
  const randomValue =
    d < 0 ? (rand(1, 30) * 10 ** -d) / (tier ? 10 : 1) : rand(2, 16) + (tier && d > 0 ? pick([0.2, 0.5, 0.7]) : 0)
  const value = Math.random() < 0.23 ? n : randomValue
  return conversion(value, from, to, tier, undefined, input)
}
