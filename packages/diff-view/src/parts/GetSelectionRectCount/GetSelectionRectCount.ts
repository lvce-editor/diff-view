import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getSelectionRects } from '../GetSelectionRects/GetSelectionRects.ts'
import { getVisibleRowLineCounts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Number of selection highlight elements rendered for the state.
export const getSelectionRectCount = (state: DiffViewState): number => {
  const { selectionAnchorRight } = state
  if (!selectionAnchorRight) {
    return 0
  }
  return getSelectionRects(state, getVisibleRowLineCounts(state)).length
}
