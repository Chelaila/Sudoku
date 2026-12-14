import type { DifficultyStats, GameRecord, HistorySummary } from '../interfaces/history'
import { DIFFICULTY_TIERS } from '../puzzles/difficulty-tiers'

export function summarizeHistory(records: readonly GameRecord[]): HistorySummary {
  const byDifficulty: DifficultyStats[] = []

  for (const { difficulty } of DIFFICULTY_TIERS) {
    const games = records.filter((record) => record.difficulty === difficulty)
    if (games.length === 0) continue
    const winTimes = games.filter((record) => record.result === 'won').map((record) => record.elapsedMs)
    byDifficulty.push({
      difficulty,
      played: games.length,
      won: winTimes.length,
      bestMs: winTimes.length > 0 ? Math.min(...winTimes) : null,
      averageMs:
        winTimes.length > 0 ? winTimes.reduce((sum, ms) => sum + ms, 0) / winTimes.length : null,
    })
  }

  return {
    played: records.length,
    won: records.filter((record) => record.result === 'won').length,
    byDifficulty,
  }
}
