import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { ScrollPosition } from '../ScrollPositionCache/ScrollPositionCache.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Scrolls a loaded diff to a remembered position. The row is clamped to the content; horizontal offsets are clamped when rendering.
export const restoreScrollPosition = (state: DiffViewState, position: ScrollPosition): DiffViewState => {
  const {
    contentLeft,
    contentRight,
    height,
    hideUnchangedRegions,
    inlineChanges,
    itemHeight,
    minimumSliderSize,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
  } = state
  const scrollState = getScrollState(height, itemHeight, getScrollLineCount(state, totalLineCount), minimumSliderSize, position.minLineY * itemHeight)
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
    deltaXLeft: position.deltaXLeft,
    deltaXRight: position.deltaXRight,
  }
}
