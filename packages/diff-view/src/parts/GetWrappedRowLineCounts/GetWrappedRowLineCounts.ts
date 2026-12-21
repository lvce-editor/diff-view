import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffRow } from '../InlineDiffRow/InlineDiffRow.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { getWrapColumnCount, isInlineDiffRendered, isWordWrapActive } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getNumberOfVisibleItems } from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { InlineDiffRowType } from '../InlineDiffRowType/InlineDiffRowType.ts'
import { VisibleLineType } from '../VisibleLine/VisibleLine.ts'

// Word wrap keeps one row per aligned diff row; a wrapped row is a whole number of item heights tall.
// Rows use `white-space: break-spaces` with breaks between any two characters, so a monospace
// line wraps after exactly `columns` characters, with tabs advancing to the next stop of 8.
const TabSize = 8

// Character index where each visual line of a wrapped line starts. The first entry is always 0.
export const getWrappedLineStarts = (text: string, columns: number): readonly number[] => {
  const starts = [0]
  if (columns <= 0) {
    return starts
  }
  let column = 0
  for (let index = 0; index < text.length; index++) {
    const isTab = text[index] === '\t'
    let width = isTab ? TabSize - (column % TabSize) : 1
    if (column > 0 && column + width > columns) {
      starts.push(index)
      column = 0
      width = isTab ? TabSize : 1
    }
    column += width
  }
  return starts
}

export const getWrappedLineCount = (text: string, columns: number): number => {
  return getWrappedLineStarts(text, columns).length
}

export interface WrappedPosition {
  // Characters before the position on its visual line.
  readonly columnInLine: number
  // Visual line of the position within its row.
  readonly lineInRow: number
}

// Maps a character column of a line to its visual line and the column on that visual line.
export const getWrappedPosition = (text: string, column: number, columns: number): WrappedPosition => {
  const starts = getWrappedLineStarts(text, columns)
  let lineInRow = 0
  while (lineInRow + 1 < starts.length && starts[lineInRow + 1] <= column) {
    lineInRow++
  }
  return { columnInLine: column - starts[lineInRow], lineInRow }
}

// Maps a visual line and a column on it back to a character column of the line.
export const getColumnFromWrappedPosition = (text: string, lineInRow: number, columnInLine: number, columns: number): number => {
  const starts = getWrappedLineStarts(text, columns)
  const line = Math.min(Math.max(lineInRow, 0), starts.length - 1)
  const end = line + 1 < starts.length ? starts[line + 1] : text.length
  return Math.min(starts[line] + Math.max(columnInLine, 0), end)
}

const getVisibleLineText = (line: VisibleLine | undefined): string => {
  if (!line || line.type === VisibleLineType.Hidden || line.lineNumber === -1) {
    return ''
  }
  return line.tokens.map((token) => token.text).join('')
}

// Both panes use the taller of the two rows, so the rows stay aligned across the sash.
export const getSideBySideRowLineCounts = (
  linesLeft: readonly VisibleLine[],
  linesRight: readonly VisibleLine[],
  columnsLeft: number,
  columnsRight: number,
): readonly number[] => {
  const length = Math.max(linesLeft.length, linesRight.length)
  return Array.from({ length }, (_, index) =>
    Math.max(
      getWrappedLineCount(getVisibleLineText(linesLeft[index]), columnsLeft),
      getWrappedLineCount(getVisibleLineText(linesRight[index]), columnsRight),
    ),
  )
}

const isTextInlineRow = (row: InlineDiffRow): boolean => {
  return row.type === InlineDiffRowType.Context || row.type === InlineDiffRowType.Deletion || row.type === InlineDiffRowType.Insertion
}

export const getInlineRowLineCounts = (rows: readonly InlineDiffRow[], columns: number): readonly number[] => {
  return rows.map((row) => (isTextInlineRow(row) ? getWrappedLineCount(row.text, columns) : 1))
}

const getSideBySideColumns = (state: DiffViewState): readonly [number, number] => {
  return [getWrapColumnCount(state, 'left'), getWrapColumnCount(state, 'right')]
}

const getRowLineCountsInRange = (state: DiffViewState, minLineY: number, maxLineY: number): readonly number[] => {
  if (isInlineDiffRendered(state)) {
    const { contentLeft, contentRight, hideUnchangedRegions } = state
    const rows = getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions).slice(minLineY, maxLineY)
    return getInlineRowLineCounts(rows, getWrapColumnCount(state, 'right'))
  }
  const {
    contentLeft,
    contentRight,
    hideUnchangedRegions,
    inlineChanges,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCountLeft,
    totalLineCountRight,
  } = state
  const { visibleLinesLeft, visibleLinesRight } = getVisibleLinesState({
    contentLeft,
    contentRight,
    hideUnchangedRegions,
    inlineChanges,
    maxLineY,
    minLineY,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCountLeft,
    totalLineCountRight,
  })
  const [columnsLeft, columnsRight] = getSideBySideColumns(state)
  return getSideBySideRowLineCounts(visibleLinesLeft, visibleLinesRight, columnsLeft, columnsRight)
}

/**
Visual line counts of the rendered rows (minLineY to maxLineY), indexed like the visible rows.
Empty when word wrap is not active, which means every row is one item height tall.
*/
export const getVisibleRowLineCounts = (state: DiffViewState): readonly number[] => {
  if (!isWordWrapActive(state)) {
    return []
  }
  if (isInlineDiffRendered(state)) {
    const { maxLineY, minLineY } = state
    return getRowLineCountsInRange(state, minLineY, maxLineY)
  }
  // The rendered side-by-side rows are the stored visible lines.
  const { visibleLinesLeft, visibleLinesRight } = state
  const [columnsLeft, columnsRight] = getSideBySideColumns(state)
  return getSideBySideRowLineCounts(visibleLinesLeft, visibleLinesRight, columnsLeft, columnsRight)
}

/**
Row count used for the vertical scroll range. Wrapped rows are taller than one item, so the
range is extended until the last rows can be scrolled completely into view. The result equals
totalLineCount when word wrap is not active.
*/
export const getScrollLineCount = (state: DiffViewState, rowCount?: number): number => {
  const { height, itemHeight, totalLineCount: stateRowCount } = state
  const totalLineCount = rowCount ?? stateRowCount
  if (!isWordWrapActive(state) || totalLineCount <= 0) {
    return totalLineCount
  }
  const visibleItemCount = getNumberOfVisibleItems(height, Math.max(itemHeight, 1))
  const tailStart = Math.max(totalLineCount - visibleItemCount, 0)
  const tailLineCounts = getRowLineCountsInRange(state, tailStart, totalLineCount)
  let visualLineCount = 0
  let firstRow = totalLineCount
  for (let index = tailLineCounts.length - 1; index >= 0; index--) {
    const lineCount = tailLineCounts[index]
    if (visualLineCount + lineCount > visibleItemCount && firstRow < totalLineCount) {
      // The scroll range ends when the first rows that fit fill the viewport.
      return firstRow + visibleItemCount
    }
    visualLineCount += lineCount
    firstRow = tailStart + index
    if (visualLineCount >= visibleItemCount) {
      return firstRow + visibleItemCount
    }
  }
  // Every row fits: the content is exactly as tall as its visual lines.
  return visualLineCount
}

export const getRowLinesClassName = (lineCount: number | undefined): string => {
  return lineCount !== undefined && lineCount > 1 ? `DiffEditorRowLines-${lineCount}` : ''
}

// Number of visual lines above a visible row.
export const getVisualLineOffset = (rowLineCounts: readonly number[], rowIndex: number): number => {
  let offset = 0
  for (let index = 0; index < rowIndex; index++) {
    offset += rowLineCounts[index] ?? 1
  }
  return offset
}
