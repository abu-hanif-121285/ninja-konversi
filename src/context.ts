import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { World } from './math'
import type { Config, Player, Store } from './model'

export type Page =
  | 'home'
  | 'profile'
  | 'login'
  | 'heroes'
  | 'settings'
  | 'learn'
  | 'map'
  | 'region'
  | 'battle'
  | 'time'
  | 'final'
  | 'evaluation'
  | 'ranking'
  | 'teacher'
  | 'guide'
  | 'collection'
  | 'credits'
export type Route = { page: Page; world?: World; tab?: number }
export interface GameContextValue {
  store: Store
  player: Player
  route: Route
  setStore: Dispatch<SetStateAction<Store>>
  updatePlayer: (update: (player: Player) => Player) => void
  open: (page: Page, options?: Omit<Route, 'page'>) => void
  back: () => void
  home: () => void
  begin: (config: Config) => void
}
export const GameContext = createContext<GameContextValue | null>(null)
export function useGame() {
  const game = useContext(GameContext)
  if (!game) throw new Error('Game belum dimuat')
  return game
}
