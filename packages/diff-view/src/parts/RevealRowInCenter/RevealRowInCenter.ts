import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Matches the height of .DiffSearchHeader, which takes space from the rows while search is visible.
const SearchHeaderHeight = 40

// Height of the area that shows rows.
export const getRowsHeight = (state: DiffViewState): number => {
  const { height, searchVisible } = state
  return height - (searchVisible ? SearchHeaderHeight : 0)
}

// Number of rows that fit completely in the rows area, always at least one.
export const getFullyVisibleRowCount = (state: DiffViewState): number => {
  const { itemHeight } = state
  return Math.max(Math.floor(getRowsHeight(state) / Math.max(itemHeight, 1)), 1)
}

// Scrolls a display row into view, centering it like VS Code when it is outside the viewport.
export const revealRowInCenter = (state: DiffViewState, row: number): DiffViewState => {
  const { height, itemHeight, minimumSliderSize, minLineY, scrollBarActive, totalLineCount } = state
  if (!scrollBarActive) {
    return state
  }
  const fullyVisibleRowCount = getFullyVisibleRowCount(state)
  if (row >= minLineY && row < minLineY + fullyVisibleRowCount) {
    return state
  }
  const rowsHeight = getRowsHeight(state)
  const nextDeltaY = row * itemHeight - Math.floor((rowsHeight - itemHeight) / 2)
  const scrollState = getScrollState(height, itemHeight, getScrollLineCount(state, totalLineCount), minimumSliderSize, nextDeltaY)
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
