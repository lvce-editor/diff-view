import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { getSelectionRects } from '../GetSelectionRects/GetSelectionRects.ts'
import { getVisibleRowLineCounts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Number of selection highlight elements rendered for the state.
export const getSelectionRectCount = (state: DiffViewState, side: HorizontalScrollPane = 'right'): number => {
  const { selectionAnchorLeft, selectionAnchorRight } = state
  const anchor = side === 'left' ? selectionAnchorLeft : selectionAnchorRight
  if (!anchor) {
    return 0
  }
  return getSelectionRects(state, getVisibleRowLineCounts(state), side).length
}
