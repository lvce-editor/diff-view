import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Unchanged rows kept above a revealed change so the change is not flush with the top edge.
const defaultContextRowCount = 3

// Scrolls so the display row has a few unchanged rows of context above it. Returns the same state when the scroll position does not change.
export const revealRowWithContext = (state: DiffViewState, row: number, contextRowCount = defaultContextRowCount): DiffViewState => {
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
    getScrollLineCount(state, totalLineCount),
    minimumSliderSize,
    Math.max(row - contextRowCount, 0) * itemHeight,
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
