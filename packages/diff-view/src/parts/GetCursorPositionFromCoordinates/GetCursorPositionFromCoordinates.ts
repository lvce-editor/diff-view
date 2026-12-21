import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics, getWrapColumnCount } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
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

export const getCursorPositionFromCoordinates = (state: DiffViewState, clientX: number, clientY: number): CursorPosition => {
  const contentLeft = state.layout === 'vertical' ? state.x : state.x + state.leftWidth
  const contentTop = state.layout === 'vertical' ? state.y + state.leftWidth : state.y
  const gutterWidth = state.lineNumbers ? state.gutterWidthVariable + CursorConstants.GutterPaddingWidth : 0
  const charWidth = CursorConstants.getCharWidth(state)
  const { deltaX } = getHorizontalScrollMetrics(state, 'right')
  const rawCursorColumnIndex = Math.floor((clientX - contentLeft - gutterWidth - CursorConstants.RowPaddingLeft + deltaX) / charWidth)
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
