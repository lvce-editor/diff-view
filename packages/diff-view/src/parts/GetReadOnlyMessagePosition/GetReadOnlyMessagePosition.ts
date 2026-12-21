import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics, getWrapColumnCount } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getVisualLineOffset, getWrappedPosition } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

export interface ReadOnlyMessagePosition {
  readonly left: number
  readonly top: number
}

// Row of the message's cursor relative to the first visible row, or -1 when that row is not shown.
const getVisibleRelativeRow = (state: DiffViewState): number => {
  const { maxLineY, minLineY, readOnlyMessage } = state
  if (!readOnlyMessage) {
    return -1
  }
  // Rows in collapsed unchanged regions have no display row.
  const displayRow = getDiffRowMap(state).left.documentToDisplay.at(readOnlyMessage.cursorRowIndex)
  if (displayRow === undefined || displayRow < minLineY || displayRow >= maxLineY) {
    return -1
  }
  return displayRow - minLineY
}

/**
The message stays at the cursor where the edit was attempted. Like VS Code, it closes when the cursor
moves or the original side loses focus; it is also hidden while its row is scrolled out of view.
*/
export const isReadOnlyMessageVisible = (state: DiffViewState): boolean => {
  const { diffMode, errorLeftMessage, focus, leftEditor, readOnlyMessage, renderModeLeft } = state
  if (!readOnlyMessage || diffMode === 'inline' || renderModeLeft !== 'text' || errorLeftMessage) {
    return false
  }
  const isAtCursor =
    readOnlyMessage.cursorRowIndex === leftEditor.cursorRowIndex && readOnlyMessage.cursorColumnIndex === leftEditor.cursorColumnIndex
  return focus === DiffEditorWhenExpression.FocusDiffEditorOriginal && isAtCursor && getVisibleRelativeRow(state) !== -1
}

/**
Position in pixels in the original pane. Like VS Code, the message is shown above the cursor's line,
or below it on the first visible line.
*/
export const getReadOnlyMessagePosition = (state: DiffViewState, rowLineCounts: readonly number[]): ReadOnlyMessagePosition | undefined => {
  const { contentLeft, itemHeight, readOnlyMessage } = state
  if (!readOnlyMessage || !isReadOnlyMessageVisible(state)) {
    return undefined
  }
  const relativeRow = getVisibleRelativeRow(state)
  let column = readOnlyMessage.cursorColumnIndex
  let visualLine = relativeRow
  if (rowLineCounts.length > 0 && relativeRow < rowLineCounts.length) {
    const lineText = getLines(contentLeft)[readOnlyMessage.cursorRowIndex] ?? ''
    const { columnInLine, lineInRow } = getWrappedPosition(lineText, column, getWrapColumnCount(state, 'left'))
    column = columnInLine
    visualLine = getVisualLineOffset(rowLineCounts, relativeRow) + lineInRow
  }
  const { deltaX, gutterWidth, rowPadding } = getHorizontalScrollMetrics(state, 'left')
  const offset = Math.max(rowPadding + column * CursorConstants.getCharWidth(state) - deltaX, 0)
  const messageLine = visualLine > 0 ? visualLine - 1 : visualLine + 1
  return {
    left: gutterWidth + offset,
    top: messageLine * itemHeight,
  }
}
