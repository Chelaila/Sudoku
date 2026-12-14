import { useEffect, useRef } from 'react'
import type { GameState } from '../interfaces/game'
import { addRecord } from './history-storage'

/**
 * Writes the game to the history once, the moment it is won or lost.
 * The timer stops on that same render, so `elapsedMs` is the final time.
 */
export function useRecordResult(state: GameState, elapsedMs: number): void {
  const recorded = useRef(false)

  useEffect(() => {
    if (state.status === 'playing' || recorded.current) return
    recorded.current = true
    const finishedAt = Date.now()
    addRecord({
      id: `${finishedAt}-${state.puzzleId}`,
      finishedAt,
      puzzleId: state.puzzleId,
      rating: state.rating,
      difficulty: state.difficulty,
      mode: state.mode,
      result: state.status,
      elapsedMs,
      mistakes: state.mistakes,
    })
  }, [state, elapsedMs])
}
