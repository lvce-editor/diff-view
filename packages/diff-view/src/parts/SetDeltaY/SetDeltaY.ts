import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Scrolls vertically to the clamped offset. Returns the same state when the offset does not change.
export const setDeltaY = (state: DiffViewState, deltaY: number): DiffViewState => {
  const {
    contentLeft,
    contentRight,
    deltaY: currentDeltaY,
    height,
    hideUnchangedRegions,
    inlineChanges,
    itemHeight,
    maxLineY,
    minimumSliderSize,
    minLineY,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
  } = state
  const scrollState = getScrollState(height, itemHeight, getScrollLineCount(state, totalLineCount), minimumSliderSize, deltaY)
  if (scrollState.deltaY === currentDeltaY && scrollState.minLineY === minLineY && scrollState.maxLineY === maxLineY) {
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
