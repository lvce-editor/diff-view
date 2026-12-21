import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getOrderedSelection, type SelectionRange } from '../SelectionRight/SelectionRight.ts'

/**
The selection of the read-only original side, from its anchor to leftEditor, ordered from start to end.
The original side is only shown, and so only selectable, as text in side-by-side mode.
*/
export const getSelectionLeft = (state: DiffViewState): SelectionRange | undefined => {
  const { contentLeft, diffMode, errorLeftMessage, leftEditor, renderModeLeft, selectionAnchorLeft } = state
  if (!selectionAnchorLeft || diffMode === 'inline' || renderModeLeft !== 'text' || errorLeftMessage) {
    return undefined
  }
  return getOrderedSelection(getLines(contentLeft), selectionAnchorLeft, leftEditor)
}
