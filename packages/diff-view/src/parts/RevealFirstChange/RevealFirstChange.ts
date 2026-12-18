import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getFirstChangeRow } from '../GetFirstChangeRow/GetFirstChangeRow.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'

// Unchanged rows kept above the first change when a diff opens, so the change is not flush with the top edge.
const contextRowCount = 3

// Scrolls so the first change is visible on first open. Callers must not use this when a saved scroll position exists.
export const revealFirstChange = (state: DiffViewState): DiffViewState => {
  const firstChangeRow = getFirstChangeRow(state)
  if (firstChangeRow < 0) {
    return state
  }
  const {
    contentLeft,
    contentRight,
    height,
    hideUnchangedRegions,
    inlineChanges,
    itemHeight,
    minimumSliderSize,
    minLineY,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
  } = state
  const scrollState = getScrollState(
    height,
    itemHeight,
    totalLineCount,
    minimumSliderSize,
    Math.max(firstChangeRow - contextRowCount, 0) * itemHeight,
  )
  if (scrollState.minLineY === minLineY) {
    return state
  }
  const visibleLinesState = getVisibleLinesState({
    contentLeft,
    contentRight,
    hideUnchangedRegions,
    inlineChanges,
    maxLineY: scrollState.maxLineY,
    minLineY: scrollState.minLineY,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCountLeft,
    totalLineCountRight,
  })
  return {
    ...state,
    ...scrollState,
    ...visibleLinesState,
  }
}
