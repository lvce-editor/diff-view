import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffChanges } from '../GetInlineDiffChanges/GetInlineDiffChanges.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'

export const getInlineDiffState = async (
  contentLeft: string,
  contentRight: string,
  diffMode: DiffMode,
  hideUnchangedRegions = false,
): Promise<{ readonly inlineChanges: readonly InlineDiffChange[]; readonly totalLineCount: number }> => {
  const linesLeft = contentLeft ? contentLeft.split('\n') : ['']
  const linesRight = contentRight ? contentRight.split('\n') : ['']
  const inlineChanges = await getInlineDiffChanges(linesLeft, linesRight)
  return {
    inlineChanges,
    totalLineCount:
      diffMode === 'inline'
        ? getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions).length
        : Math.max(getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions).length, 1),
  }
}
