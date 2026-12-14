import type { GameState } from './game'
import type { Lesson } from './lesson'

export type AppScreen =
  | { readonly kind: 'menu' }
  | { readonly kind: 'history' }
  | { readonly kind: 'learn' }
  | { readonly kind: 'lesson'; readonly lesson: Lesson }
  | {
      readonly kind: 'game'
      readonly game: GameState
      readonly elapsedMs: number
      /** Changes on every new/resumed game so the game screen remounts clean. */
      readonly sessionId: number
    }
