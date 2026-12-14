import { CELL_COUNT, indexAt } from '../core/grid'
import type { CellRef, DiagramMark, DiagramSpec, DigitComparison } from '../interfaces/lesson'

export type NoteState = 'normal' | 'key' | 'struck'

export interface DiagramCellView {
  readonly index: number
  /** 0 = empty. */
  readonly value: number
  /** Deduced in this step: drawn in the accent color. */
  readonly placed: boolean
  /** Position d-1 holds the state of note d, or null when absent. */
  readonly notes: readonly (NoteState | null)[]
  readonly marks: readonly DiagramMark[]
}

export interface ComparisonView {
  readonly a: { readonly label: string; readonly counts: readonly number[] }
  readonly b: { readonly label: string; readonly counts: readonly number[] }
  readonly equal: boolean
}

export function cellIndex(ref: CellRef): number {
  const match = /^r([1-9])c([1-9])$/.exec(ref)
  if (!match) throw new Error(`Bad cell reference: ${ref}`)
  return indexAt(Number(match[1]) - 1, Number(match[2]) - 1)
}

/** Flattens a lesson diagram into one view per cell. */
export function buildDiagram(spec: DiagramSpec): DiagramCellView[] {
  const values = Array.from({ length: CELL_COUNT }, (_, index) => Number(spec.grid?.[index]) || 0)
  const placed = new Array<boolean>(CELL_COUNT).fill(false)
  const notes = Array.from({ length: CELL_COUNT }, () => new Array<NoteState | null>(9).fill(null))
  const marks = Array.from({ length: CELL_COUNT }, () => [] as DiagramMark[])

  for (const [ref, value] of entries(spec.values)) values[cellIndex(ref)] = value
  for (const [ref, value] of entries(spec.placed)) {
    values[cellIndex(ref)] = value
    placed[cellIndex(ref)] = true
  }
  // Later layers win: a key or struck note overrides the plain one.
  const layers = [
    [spec.notes, 'normal'],
    [spec.keyNotes, 'key'],
    [spec.struck, 'struck'],
  ] as const
  for (const [layer, state] of layers) {
    for (const [ref, digits] of entries(layer)) {
      for (const digit of digits) notes[cellIndex(ref)][Number(digit) - 1] = state
    }
  }
  for (const [mark, refs] of entries(spec.marks)) {
    for (const ref of refs) marks[cellIndex(ref)].push(mark)
  }

  return values.map((value, index) => ({
    index,
    value,
    placed: placed[index],
    notes: notes[index],
    marks: marks[index],
  }))
}

/** Counts each digit 1–9 on both sides, as the set-equivalence lessons need. */
export function buildComparison(
  cells: readonly DiagramCellView[],
  compare: DigitComparison,
): ComparisonView {
  const count = (refs: readonly CellRef[]) => {
    const counts = new Array<number>(9).fill(0)
    for (const ref of refs) {
      const value = cells[cellIndex(ref)].value
      if (value !== 0) counts[value - 1]++
    }
    return counts
  }
  const a = count(compare.a.cells)
  const b = count(compare.b.cells).map((n) => n - (compare.removeSetsFromB ?? 0))
  return {
    a: { label: compare.a.label, counts: a },
    b: { label: compare.b.label, counts: b },
    equal: a.every((n, i) => n === b[i]),
  }
}

/** Object.entries for the sparse, readonly records used by DiagramSpec. */
function entries<K extends string, V>(record: Readonly<Partial<Record<K, V>>> | undefined): [K, V][] {
  return Object.entries(record ?? {}).filter((entry): entry is [K, V] => entry[1] !== undefined)
}
