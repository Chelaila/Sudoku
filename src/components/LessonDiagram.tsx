import { colOf, DIGITS, rowOf } from '../core/grid'
import { LABELS } from '../i18n/labels'
import type { DiagramSpec, DigitComparison } from '../interfaces/lesson'
import { cx } from '../lib/class-names'
import { buildComparison, buildDiagram, type DiagramCellView } from '../learn/diagram-view'
import './game.css'
import './learn.css'

interface LessonDiagramProps {
  readonly spec: DiagramSpec
  readonly compare?: DigitComparison
}

/** Read-only board for a lesson step. Reuses the game's cell styling. */
export function LessonDiagram({ spec, compare }: LessonDiagramProps) {
  const cells = buildDiagram(spec)
  const comparison = compare ? buildComparison(cells, compare) : null

  return (
    <>
      <div className="diagram__frame">
        <div className="diagram" role="img" aria-label={LABELS.learn.diagram}>
          {cells.map((cell) => (
            <DiagramCell key={cell.index} cell={cell} />
          ))}
        </div>
      </div>

      {comparison && (
        <div className="compare">
          <table>
            <thead>
              <tr>
                <th scope="row">{LABELS.learn.digit}</th>
                {DIGITS.map((digit) => (
                  <th key={digit} scope="col">
                    {digit}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[comparison.a, comparison.b].map((side, sideIndex) => (
                <tr key={side.label} className={sideIndex === 0 ? 'is-a' : 'is-b'}>
                  <th scope="row">{side.label}</th>
                  {side.counts.map((count, i) => (
                    <td key={i}>{count}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className={cx('compare__result', comparison.equal && 'is-equal')}>
            {comparison.equal ? `✓ ${LABELS.learn.compareEqual}` : LABELS.learn.compareDiff}
          </p>
        </div>
      )}
    </>
  )
}

function DiagramCell({ cell }: { readonly cell: DiagramCellView }) {
  const hasNotes = cell.notes.some((note) => note !== null)

  return (
    <div
      className={cx(
        'cell',
        cell.value !== 0 && (cell.placed ? 'is-placed' : 'is-given'),
        ...cell.marks.map((mark) => `is-mark-${mark}`),
      )}
      data-row={rowOf(cell.index)}
      data-col={colOf(cell.index)}
    >
      {cell.value !== 0 ? (
        <span className="cell__value">{cell.value}</span>
      ) : (
        hasNotes && (
          <span className="cell__notes">
            {cell.notes.map((note, i) => (
              <span
                key={i}
                className={cx(note === 'key' && 'is-highlighted', note === 'struck' && 'is-struck')}
              >
                {note ? i + 1 : ''}
              </span>
            ))}
          </span>
        )
      )}
    </div>
  )
}
