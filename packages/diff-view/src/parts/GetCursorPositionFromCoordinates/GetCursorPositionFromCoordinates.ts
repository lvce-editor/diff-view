import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'

export interface CursorPosition {
  readonly cursorColumnIndex: number
  readonly cursorRowIndex: number
}

export const getCursorPositionFromCoordinates = (state: DiffViewState, clientX: number, clientY: number): CursorPosition => {
  const contentLeft = state.layout === 'vertical' ? state.x : state.x + state.leftWidth
  const contentTop = state.layout === 'vertical' ? state.y + state.leftWidth : state.y
  const gutterWidth = state.lineNumbers ? state.gutterWidthVariable + CursorConstants.GutterPaddingWidth : 0
  const charWidth = CursorConstants.getCharWidth(state)
  const { deltaX } = getHorizontalScrollMetrics(state, 'right')
  const rawCursorColumnIndex = Math.floor((clientX - contentLeft - gutterWidth - CursorConstants.RowPaddingLeft + deltaX) / charWidth)
  const rawCursorRowIndex = state.minLineY + Math.floor((clientY - contentTop) / state.itemHeight)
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
  return {
    cursorColumnIndex: Math.min(Math.max(rawCursorColumnIndex, 0), line.length),
    cursorRowIndex,
  }
}
