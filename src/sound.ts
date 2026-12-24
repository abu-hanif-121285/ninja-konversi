type Effect = 'tap' | 'win' | 'hit' | 'miss' | 'tick' | 'power' | 'buy' | 'lose'
const sfx: Record<Effect, number[]> = {
  tap: [600, 900],
  hit: [523, 659, 784, 1046],
  miss: [300, 184, 130],
  tick: [880],
  power: [330, 440, 659, 880],
  buy: [880, 1109, 1318],
  win: [392, 523, 659, 784, 1046, 784, 1046],
  lose: [392, 370, 293, 196],
}
let audio: AudioContext | undefined
let musicGain: GainNode | undefined
let effects = true
let music = true
let beat = 0
let loop: ReturnType<typeof setInterval> | undefined

function tone(freq: number, length: number, amp: number, delay: number, wave: OscillatorType, bg = false) {
  if (!audio || !musicGain) return
  const voice = audio.createOscillator()
  const gain = audio.createGain()
  const t = audio.currentTime + delay
  voice.type = wave
  voice.frequency.value = freq
  voice.connect(gain)
  gain.connect(bg ? musicGain : audio.destination)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(amp, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.00005, t + length)
  voice.start(t)
  voice.stop(t + length + 0.02)
  voice.onended = () => {
    voice.disconnect()
    gain.disconnect()
  }
}

const melody = [
  0, 4, 7, 9, 12, 0, 9, 7, 4, 2, 4, 7, 2, 0, 0, -3, 0, 4, 7, 14, 12, 9, 7, 4, 2, 4, 2, -3, 0, 0, -5, -3,
]
const bass = [-12, -17, -15, -17, -12, -8, -15, -17]
function playBeat() {
  if (!music || document.hidden || !audio || audio.state !== 'running') return
  const key = (n: number) => 293.66 * 2 ** (n / 12)
  if (beat % 8 !== 5 && beat % 16 !== 13) {
    const note = key(melody[beat])
    tone(note, 0.62, 0.049, 0, 'triangle', true)
    tone(note * 2, 0.18, 0.009, 0, 'sine', true)
    tone(note, 0.45, 0.012, 0.33, 'sine', true)
  }
  if (beat % 2 === 0) {
    tone(key(bass[beat >> 2] + (beat % 4 ? 7 : 0)), 0.65, 0.065, 0, 'sine', true)
    tone(beat % 4 ? 135 : 88, 0.175, 0.06, 0, 'triangle', true)
  }
  beat = (beat + 1) % melody.length
}

export function unlockAudio() {
  if (!window.AudioContext) return
  if (!audio) {
    audio = new AudioContext()
    musicGain = audio.createGain()
    musicGain.gain.value = music ? 0.75 : 0
    musicGain.connect(audio.destination)
    loop = setInterval(playBeat, 254)
  }
  if (audio.state === 'suspended') void audio.resume().catch(() => {})
}
export function setSound(bgm: boolean, fx: boolean) {
  effects = fx
  music = bgm
  if (musicGain && audio) musicGain.gain.setTargetAtTime(music ? 0.75 : 0, audio.currentTime, 0.05)
}
export function sound(type: Effect) {
  if (!effects || !audio) return
  const gap = type === 'tap' ? 0.035 : type === 'win' ? 0.13 : 0.072
  sfx[type].forEach((f, i) =>
    tone(
      f,
      type === 'tap' ? 0.08 : 0.34,
      type === 'tap' ? 0.052 : 0.11,
      gap * i,
      type === 'miss' || type === 'lose' ? 'triangle' : 'sine'
    )
  )
}
export function releaseAudio() {
  if (loop) clearInterval(loop)
  if (audio) void audio.close()
  audio = undefined
  musicGain = undefined
}
