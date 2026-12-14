/** A cell written the way players say it: "r2c3" = row 2, column 3 (1-based). */
export type CellRef = `r${number}c${number}`

/**
 * How a diagram cell is painted. Every mark also has a non-color cue in CSS
 * (border, hatching), so lessons read in high contrast and for color blindness.
 */
export type DiagramMark =
  | 'unit' // the row/column/box being looked at
  | 'focus' // the cell(s) the step is about
  | 'a' // first color (blue): one side of a chain / set
  | 'b' // second color (green): the other side
  | 'both' // belongs to both colors (set equivalence overlap)
  | 'target' // where something gets eliminated
  | 'blocked' // ruled out for the digit being studied
  | 'dim' // removed from the picture

export interface DiagramSpec {
  /** Full 81-char board of givens ('0' or '.' = empty). Merged under `values`. */
  readonly grid?: string
  readonly values?: Readonly<Partial<Record<CellRef, number>>>
  /** Digits the step just deduced: drawn in the accent color. */
  readonly placed?: Readonly<Partial<Record<CellRef, number>>>
  /** Pencil marks, as digit strings: { r1c1: '37' }. */
  readonly notes?: Readonly<Partial<Record<CellRef, string>>>
  /** Notes to emphasize (added to the cell's notes if missing). */
  readonly keyNotes?: Readonly<Partial<Record<CellRef, string>>>
  /** Notes being eliminated: drawn crossed out in red. */
  readonly struck?: Readonly<Partial<Record<CellRef, string>>>
  readonly marks?: Readonly<Partial<Record<DiagramMark, readonly CellRef[]>>>
}

/** Two groups of cells whose digits the lesson compares, counted from the diagram. */
export interface DigitComparison {
  readonly a: { readonly label: string; readonly cells: readonly CellRef[] }
  readonly b: { readonly label: string; readonly cells: readonly CellRef[] }
  /** Full 1–9 sets taken out of side b before comparing. */
  readonly removeSetsFromB?: number
}

export interface LessonStep {
  readonly text: string
  readonly diagram: DiagramSpec
  readonly compare?: DigitComparison
}

export type LessonLevel = 'basic' | 'intermediate' | 'advanced' | 'theory'

export interface Lesson {
  readonly id: string
  readonly level: LessonLevel
  readonly name: string
  /** One line for the list. */
  readonly summary: string
  readonly steps: readonly LessonStep[]
  /** "How to spot it" while playing. */
  readonly spot: string
}
