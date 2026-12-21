import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'

export const getInlineDiffTotalLineCount = (
  contentLeft: string,
  contentRight: string,
  diffMode: DiffMode,
  hideUnchangedRegions: boolean,
  inlineChanges: readonly InlineDiffChange[],
): number => {
  return diffMode === 'inline'
    ? getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions).length
    : Math.max(getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions).length, 1)
}
