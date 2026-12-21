import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getFirstChangeRow } from '../GetFirstChangeRow/GetFirstChangeRow.ts'
import { getFullyVisibleRowCount } from '../RevealRowInCenter/RevealRowInCenter.ts'
import { revealRowWithContext } from '../RevealRowWithContext/RevealRowWithContext.ts'

// Like VS Code, the first change gets about a third of the visible rows above it as context.
const getContextRowCount = (state: DiffViewState): number => {
  return Math.floor(getFullyVisibleRowCount(state) / 3)
}

// Scrolls so the first change is visible on first open. Callers must not use this when a saved scroll position exists.
export const revealFirstChange = (state: DiffViewState): DiffViewState => {
  const firstChangeRow = getFirstChangeRow(state)
  if (firstChangeRow < 0) {
    return state
  }
  const { minLineY } = state
  // A change that is already in the first screen is left where it is.
  if (firstChangeRow >= minLineY && firstChangeRow < minLineY + getFullyVisibleRowCount(state)) {
    return state
  }
  return revealRowWithContext(state, firstChangeRow, getContextRowCount(state))
}
