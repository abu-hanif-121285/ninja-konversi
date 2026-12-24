import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useGame } from './context'
import { art, levelInfo, titleOf, type Player } from './model'
import { fmt } from './math'
import { Avatar } from './Home'
import './ui.css'

export type Color = 'blue' | 'orange' | 'green' | 'red' | 'purple' | 'light' | 'dark'
export function Btn({
  color = 'blue',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { color?: Color }) {
  return (
    <button type="button" className={`game-button ${color} ${className}`} {...props}>
      {children}
    </button>
  )
}

interface FrameProps {
  title: string
  icon: string
  size?: 'small' | 'medium' | 'wide'
  children: ReactNode
  nested?: boolean
  className?: string
  close?: () => void
}

export function Frame({ title, icon, children, size = 'wide', nested, className = '', close }: FrameProps) {
  const { home, back } = useGame()
  const dialog = useRef<HTMLDivElement>(null)
  const closeFrame = close || home
  useEffect(() => {
    dialog.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div
      className={'panel-shade ' + className}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeFrame()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={'game-window ' + size}
        ref={dialog}
        tabIndex={-1}
        initial={{ y: 13, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 385 }}
      >
        <header className="window-top">
          {nested && (
            <button className="round-nav back" aria-label="Kembali" onClick={back}>
              <ArrowLeft strokeWidth={3.8} />
            </button>
          )}
          <h2>
            <img src={art(icon)} alt="" />
            {title}
          </h2>
          <button
            className="round-nav exit"
            aria-label={close ? 'Keluar' : 'Tutup dan kembali ke beranda'}
            onClick={closeFrame}
          >
            <X strokeWidth={4} />
          </button>
        </header>
        <div className="window-body">{children}</div>
      </motion.div>
    </div>
  )
}

export function Tabs({
  labels,
  current,
  onChange,
  label = 'Pilihan',
}: {
  labels: ReactNode[]
  current: number
  onChange: (i: number) => void
  label?: string
}) {
  return (
    <div className="game-tabs" role="group" aria-label={label}>
      {labels.map((item, i) => (
        <button key={i} aria-pressed={current === i} onClick={() => onChange(i)}>
          {item}
        </button>
      ))}
    </div>
  )
}

export function Meter({ value, kind = 'blue' }: { value: number; kind?: Color }) {
  return (
    <span
      className={'meter ' + kind}
      role="meter"
      aria-label="Progres"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </span>
  )
}
export function Count({ icon, amount, prefix = '' }: { icon: string; amount: number; prefix?: string }) {
  return (
    <span className="reward-count">
      <img src={art(icon)} alt={icon === 'star' ? 'Bintang' : 'Koin'} />
      {prefix}
      {fmt(amount)}
    </span>
  )
}
export function Identity({ p }: { p: Player }) {
  const { level, progress, total } = levelInfo(p.xp)
  return (
    <div className="identity">
      <Avatar player={p} />
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <h3 className="break-words">{p.name}</h3>
          <strong>Level {level}</strong>
        </div>
        <div className="mb-2 flex flex-wrap justify-between gap-x-3 text-sm">
          <span>{titleOf(p)}</span>
          <span>
            {progress} / {total} XP
          </span>
        </div>
        <Meter value={(progress / total) * 100} />
      </div>
    </div>
  )
}
export function Steps({ list }: { list: string[] }) {
  return (
    <ol className="steps">
      {list.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ol>
  )
}
export function Coins({ p }: { p: Player }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-black text-blue-950">
      <Count icon="coin" amount={p.coins} />
      <Count icon="star" amount={p.stars} />
      <span>{fmt(p.xp)} XP</span>
    </div>
  )
}
