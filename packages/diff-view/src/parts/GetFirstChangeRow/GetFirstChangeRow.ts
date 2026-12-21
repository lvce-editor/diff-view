import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'
import { InlineDiffRowType } from '../InlineDiffRowType/InlineDiffRowType.ts'

const isChange = (change: InlineDiffChange | undefined): boolean => {
  return change !== undefined && change.type !== InlineDiffChangeType.None
}

// Returns the displayed row index of the first changed row in the current diff mode, or -1 when there is nothing to reveal.
// Inline changes are empty for image, error and non-text diffs, so those never reveal a row.
export const getFirstChangeRow = (state: DiffViewState): number => {
  const { contentLeft, contentRight, diffMode, hideUnchangedRegions, inlineChanges } = state
  if (inlineChanges.length === 0) {
    return -1
  }
  if (diffMode === 'inline') {
    return getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions).findIndex(
      (row) => row.type === InlineDiffRowType.Deletion || row.type === InlineDiffRowType.Insertion,
    )
  }
  return getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions).findIndex((row) => isChange(row.leftChange) || isChange(row.rightChange))
}
