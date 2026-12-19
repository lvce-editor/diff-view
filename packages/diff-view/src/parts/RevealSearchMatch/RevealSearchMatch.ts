import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { revealColumnRange } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'

// Matches the height of .DiffSearchHeader, which takes space from the rows while search is visible.
const SearchHeaderHeight = 40

const getFullyVisibleRowCount = (state: DiffViewState): number => {
  const { height, itemHeight, searchVisible } = state
  const rowsHeight = height - (searchVisible ? SearchHeaderHeight : 0)
  return Math.max(Math.floor(rowsHeight / Math.max(itemHeight, 1)), 1)
}

// Scrolls a display row into view, centering it like VS Code when it is outside the viewport.
const revealRow = (state: DiffViewState, row: number): DiffViewState => {
  const { height, itemHeight, minimumSliderSize, minLineY, scrollBarActive, searchVisible, totalLineCount } = state
  if (!scrollBarActive) {
    return state
  }
  const fullyVisibleRowCount = getFullyVisibleRowCount(state)
  if (row >= minLineY && row < minLineY + fullyVisibleRowCount) {
    return state
  }
  const rowsHeight = height - (searchVisible ? SearchHeaderHeight : 0)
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

// Reveals the row of a search match and scrolls its pane horizontally to the match. Inline matches use the single inline pane.
export const revealSearchMatch = (state: DiffViewState, match: SearchMatch): DiffViewState => {
  const { end, row, side, start } = match
  const pane = side === 'left' ? 'left' : 'right'
  return revealColumnRange(revealRow(state, row), pane, start, end)
}
