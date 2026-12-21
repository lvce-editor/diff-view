import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getSideBySideRevertRows } from '../GetSideBySideRevertRows/GetSideBySideRevertRows.ts'

export const getVisibleRevertRows = (state: DiffViewState): readonly (number | undefined)[] => {
  const { errorRightMessage, hideUnchangedRegions, inlineChanges, minLineY, renderModeRight, visibleLinesRight } = state
  const hunks = renderModeRight === 'text' && !errorRightMessage ? getHunks(inlineChanges) : []
  const displayRows = getSideBySideRevertRows(inlineChanges, hunks, hideUnchangedRegions)
  return Array.from({ length: visibleLinesRight.length }, (_, relativeRow) => displayRows[minLineY + relativeRow])
}
