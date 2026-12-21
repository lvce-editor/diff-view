import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { setSyncedDeltaX } from '../SetSyncedDeltaX/SetSyncedDeltaX.ts'

const CursorWidth = 2

// Scrolls a pane horizontally as little as possible so that the columns from start to end are visible.
// When the range is wider than the pane, its start is shown.
export const revealColumnRange = (
  state: DiffViewState,
  pane: HorizontalScrollPane,
  startColumn: number,
  endColumn: number,
  trailingWidth = 0,
): DiffViewState => {
  const { deltaX, maxDeltaX, rowPadding, viewportWidth } = getHorizontalScrollMetrics(state, pane)
  if (maxDeltaX === 0) {
    return state
  }
  const charWidth = CursorConstants.getCharWidth(state)
  const startLeft = rowPadding + startColumn * charWidth
  const endRight = rowPadding + endColumn * charWidth + trailingWidth
  const maximumDeltaX = startLeft - rowPadding
  const minimumDeltaX = Math.min(endRight + rowPadding - viewportWidth, maximumDeltaX)
  if (deltaX < minimumDeltaX) {
    return setSyncedDeltaX(state, pane, minimumDeltaX)
  }
  if (deltaX > maximumDeltaX) {
    return setSyncedDeltaX(state, pane, maximumDeltaX)
  }
  return state
}

// Scrolls the modified (right) pane, or the single inline pane, so that the cursor column is visible.
export const revealCursorHorizontally = (state: DiffViewState): DiffViewState => {
  const { rightEditor } = state
  const { cursorColumnIndex } = rightEditor
  return revealColumnRange(state, 'right', cursorColumnIndex, cursorColumnIndex, CursorWidth)
}
