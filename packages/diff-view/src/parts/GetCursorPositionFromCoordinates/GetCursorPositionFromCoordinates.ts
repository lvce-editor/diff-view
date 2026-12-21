import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics, getWrapColumnCount, isInlineDiffRendered } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getColumnFromWrappedPosition, getVisibleRowLineCounts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

export interface CursorPosition {
  readonly cursorColumnIndex: number
  readonly cursorRowIndex: number
}

interface RowHit {
  // Visual line within the row; 0 without word wrap.
  readonly lineInRow: number
  readonly rowIndex: number
}

// Finds the display row under a visual line offset from the top of the rows. Wrapped rows span several lines.
const getRowHit = (minLineY: number, visualLine: number, rowLineCounts: readonly number[]): RowHit => {
  if (visualLine < 0) {
    return { lineInRow: 0, rowIndex: minLineY + visualLine }
  }
  let remaining = visualLine
  for (const [index, lineCount] of rowLineCounts.entries()) {
    if (remaining < lineCount) {
      return { lineInRow: remaining, rowIndex: minLineY + index }
    }
    remaining -= lineCount
  }
  return { lineInRow: 0, rowIndex: minLineY + rowLineCounts.length + remaining }
}

interface TextOrigin {
  // Client x of column 0 before horizontal scrolling.
  readonly left: number
  // Client y of the first visible row.
  readonly top: number
}

const getTextOrigin = (state: DiffViewState): TextOrigin => {
  if (isInlineDiffRendered(state)) {
    // The single inline pane: line numbers and indicators, then rows with their own padding.
    const { clientLeft, rowPadding } = getHorizontalScrollMetrics(state, 'right')
    return { left: clientLeft + rowPadding, top: state.y }
  }
  const contentLeft = state.layout === 'vertical' ? state.x : state.x + state.leftWidth
  const contentTop = state.layout === 'vertical' ? state.y + state.leftWidth : state.y
  const gutterWidth = state.lineNumbers ? state.gutterWidthVariable + CursorConstants.GutterPaddingWidth : 0
  return { left: contentLeft + gutterWidth + CursorConstants.RowPaddingLeft, top: contentTop }
}

// In inline mode, deleted rows belong to the original side only. Like a missing row, they map to the next modified line.
export const getCursorPositionFromCoordinates = (state: DiffViewState, clientX: number, clientY: number): CursorPosition => {
  const { left: textLeft, top: contentTop } = getTextOrigin(state)
  const charWidth = CursorConstants.getCharWidth(state)
  const { deltaX } = getHorizontalScrollMetrics(state, 'right')
  const rawCursorColumnIndex = Math.floor((clientX - textLeft + deltaX) / charWidth)
  const rowLineCounts = getVisibleRowLineCounts(state)
  const { lineInRow, rowIndex: rawCursorRowIndex } = getRowHit(state.minLineY, Math.floor((clientY - contentTop) / state.itemHeight), rowLineCounts)
  const maxCursorRowIndex = Math.max(state.totalLineCountRight - 1, 0)
  const { displayToDocument } = getDiffRowMap(state).right
  const displayRowIndex = Math.min(Math.max(rawCursorRowIndex, 0), displayToDocument.length - 1)
  // A missing row has no cursor position. Prefer the following document line,
  // or the last document line when clicking a trailing gap.
  let mappedRowIndex = displayToDocument[displayRowIndex]
  for (let index = displayRowIndex + 1; mappedRowIndex == null && index < displayToDocument.length; index++) {
    mappedRowIndex = displayToDocument[index]
  }
  const cursorRowIndex = Math.min(Math.max(mappedRowIndex ?? maxCursorRowIndex, 0), maxCursorRowIndex)
  const line = state.contentRight.split('\n')[cursorRowIndex] || ''
  if (rowLineCounts.length > 0 && mappedRowIndex === displayToDocument[displayRowIndex]) {
    // A wrapped row: the column counts from the start of the clicked visual line.
    return {
      cursorColumnIndex: getColumnFromWrappedPosition(line, lineInRow, rawCursorColumnIndex, getWrapColumnCount(state, 'right')),
      cursorRowIndex,
    }
  }
  return {
    cursorColumnIndex: Math.min(Math.max(rawCursorColumnIndex, 0), line.length),
    cursorRowIndex,
  }
}
