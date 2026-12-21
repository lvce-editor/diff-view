import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getFirstChangeRow } from '../GetFirstChangeRow/GetFirstChangeRow.ts'
import { revealRowWithContext } from '../RevealRowWithContext/RevealRowWithContext.ts'

// Scrolls so the first change is visible on first open. Callers must not use this when a saved scroll position exists.
export const revealFirstChange = (state: DiffViewState): DiffViewState => {
  const firstChangeRow = getFirstChangeRow(state)
  if (firstChangeRow < 0) {
    return state
  }
  return revealRowWithContext(state, firstChangeRow)
}
