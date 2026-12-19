import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffChanges } from '../GetInlineDiffChanges/GetInlineDiffChanges.ts'
import { getInlineDiffTotalLineCount } from '../GetInlineDiffTotalLineCount/GetInlineDiffTotalLineCount.ts'
import { getLines } from '../GetLines/GetLines.ts'

export const getDiffLines = (content: string): readonly string[] => {
  return getLines(content)
}

export const getInlineDiffState = async (
  contentLeft: string,
  contentRight: string,
  diffMode: DiffMode,
  hideUnchangedRegions = false,
): Promise<{ readonly inlineChanges: readonly InlineDiffChange[]; readonly totalLineCount: number }> => {
  const inlineChanges = await getInlineDiffChanges(getDiffLines(contentLeft), getDiffLines(contentRight))
  return {
    inlineChanges,
    totalLineCount: getInlineDiffTotalLineCount(contentLeft, contentRight, diffMode, hideUnchangedRegions, inlineChanges),
  }
}
