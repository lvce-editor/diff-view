import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { EditedLineRange } from '../GetEditedLineRange/GetEditedLineRange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { mergeEditDecorations } from '../ApplyEditDecorations/ApplyEditDecorations.ts'
import { getEditedLineRange } from '../GetEditedLineRange/GetEditedLineRange.ts'
import { getInlineDiffTotalLineCount } from '../GetInlineDiffTotalLineCount/GetInlineDiffTotalLineCount.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getProvisionalLineTokens } from '../GetProvisionalLineTokens/GetProvisionalLineTokens.ts'
import { shiftInlineChanges } from '../ShiftInlineChanges/ShiftInlineChanges.ts'

const getProvisionalTokenizedLines = (
  tokenizedLines: readonly TokenizedLine[],
  oldLines: readonly string[],
  newLines: readonly string[],
  range: EditedLineRange,
): readonly TokenizedLine[] => {
  const { newCount, oldCount, start } = range
  if (tokenizedLines.length === 0) {
    return tokenizedLines
  }
  const editedLines: TokenizedLine[] = []
  for (let index = 0; index < newCount; index++) {
    // An edit within one line keeps its highlighting, added lines are shown as plain text until they are tokenized.
    editedLines.push(
      oldCount === newCount ? getProvisionalLineTokens(tokenizedLines[start + index], oldLines[start + index], newLines[start + index]) : [],
    )
  }
  return [...tokenizedLines.slice(0, start), ...editedLines, ...tokenizedLines.slice(start + oldCount)]
}

/**
Shows an edit right away: the rows and highlighting of the previous diff are moved to the edited
lines, so typing does not wait for the re-diff and re-tokenization of both files. The debounced
results replace them later; see EditDecorationScheduler.
*/
export const applyProvisionalEdit = (before: DiffViewState, edited: DiffViewState): DiffViewState => {
  if (before.contentRight === edited.contentRight) {
    return edited
  }
  const oldLines = getLines(before.contentRight)
  const newLines = getLines(edited.contentRight)
  const range = getEditedLineRange(oldLines, newLines)
  const inlineChanges = shiftInlineChanges(edited.inlineChanges, range)
  // Same line count as getEditDecorations computes.
  const canComputeInlineDiff = edited.renderModeLeft === 'text' && !edited.errorLeftMessage
  const totalLineCount = canComputeInlineDiff
    ? getInlineDiffTotalLineCount(edited.contentLeft, edited.contentRight, edited.diffMode, edited.hideUnchangedRegions, inlineChanges)
    : Math.max(edited.totalLineCountLeft, edited.totalLineCountRight)
  return mergeEditDecorations(edited, {
    inlineChanges,
    languageIdLeft: edited.languageIdLeft,
    languageIdRight: edited.languageIdRight,
    tokenizedLinesLeft: edited.tokenizedLinesLeft,
    tokenizedLinesRight: getProvisionalTokenizedLines(edited.tokenizedLinesRight, oldLines, newLines, range),
    totalLineCount,
  })
}
