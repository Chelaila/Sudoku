import type { GameRecord } from '../interfaces/history'

const STORAGE_KEY = 'sudoku.history'
/** Enough for real stats while keeping localStorage small (~200 bytes each). */
const MAX_RECORDS = 500

interface HistoryFile {
  readonly version: 1
  /** Newest first. */
  readonly records: readonly GameRecord[]
}

export function loadHistory(): readonly GameRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const file = JSON.parse(raw) as HistoryFile
    return file.version === 1 && Array.isArray(file.records) ? file.records : []
  } catch {
    return []
  }
}

/** Best effort, like the autosave: a full storage must not break the game. */
export function addRecord(record: GameRecord): void {
  const records = [record, ...loadHistory()].slice(0, MAX_RECORDS)
  write({ version: 1, records })
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clean if storage is unavailable.
  }
}

function write(file: HistoryFile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(file))
  } catch {
    // The game result is still shown; it just won't be in the history.
  }
}
