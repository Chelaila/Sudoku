import type { GameMode } from './game'
import type { Difficulty } from './puzzle'

/** One finished game (won or lost). Abandoned games are not recorded. */
export interface GameRecord {
  readonly id: string
  /** Epoch ms when the game ended. */
  readonly finishedAt: number
  readonly puzzleId: string
  readonly rating: number
  readonly difficulty: Difficulty
  readonly mode: GameMode
  readonly result: 'won' | 'lost'
  readonly elapsedMs: number
  readonly mistakes: number
}

export interface DifficultyStats {
  readonly difficulty: Difficulty
  readonly played: number
  readonly won: number
  /** Over won games only; null when none was won. */
  readonly bestMs: number | null
  readonly averageMs: number | null
}

export interface HistorySummary {
  readonly played: number
  readonly won: number
  /** Only difficulties with at least one game, in menu order. */
  readonly byDifficulty: readonly DifficultyStats[]
}
