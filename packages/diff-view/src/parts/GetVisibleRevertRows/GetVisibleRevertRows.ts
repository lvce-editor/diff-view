import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getSideBySideRevertRows } from '../GetSideBySideRevertRows/GetSideBySideRevertRows.ts'

// Hunk index of each visible side-by-side row that carries the hunk's buttons, indexed like visibleLinesRight.
// Display rows are absolute; the visible window starts at minLineY.
export const getVisibleRevertRows = (state: DiffViewState): readonly (number | undefined)[] => {
  const { errorRightMessage, hideUnchangedRegions, inlineChanges, minLineY, renderModeRight, visibleLinesRight } = state
  // Revert actions are only offered when the modified side is editable text.
  const hunks = renderModeRight === 'text' && !errorRightMessage ? getHunks(inlineChanges) : []
  const displayRows = getSideBySideRevertRows(inlineChanges, hunks, hideUnchangedRegions)
  return Array.from({ length: visibleLinesRight.length }, (_, relativeRow) => displayRows[minLineY + relativeRow])
}
