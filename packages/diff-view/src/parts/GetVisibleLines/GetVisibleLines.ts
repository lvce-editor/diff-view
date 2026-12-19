import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { applyChangedRanges } from '../ApplyChangedRanges/ApplyChangedRanges.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getChangedRanges } from '../GetChangedRanges/GetChangedRanges.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'
import { getVisibleRows } from '../GetVisibleRows/GetVisibleRows.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'
import { VisibleLineType as VisibleLineTypeValue } from '../VisibleLine/VisibleLine.ts'
import { getLine } from './GetLine/GetLine.ts'
import { getTokens } from './GetTokens/GetTokens.ts'
import { getVisibleLineType } from './GetVisibleLineType/GetVisibleLineType.ts'

type DiffSide = 'left' | 'right'

const getInlineChangeLineIndex = (inlineChange: InlineDiffChange | undefined, side: DiffSide): number => {
  if (!inlineChange) {
    return -1
  }
  if (side === 'left') {
    return inlineChange.leftIndex
  }
  return inlineChange.rightIndex
}

const isPairedChange = (visibleRow: ReturnType<typeof getVisibleInlineDiffRows>[number]): boolean => {
  return visibleRow.leftChange?.type === InlineDiffChangeType.Deletion && visibleRow.rightChange?.type === InlineDiffChangeType.Insertion
}

export const getVisibleLines = (
  content: string,
  otherContent: string,
  totalLineCount: number,
  inlineChanges: readonly InlineDiffChange[],
  minLineY: number,
  maxLineY: number,
  side: DiffSide,
  tokenizedLines: readonly TokenizedLine[] = [],
  hideUnchangedRegions = false,
): readonly VisibleLine[] => {
  if (inlineChanges.length === 0) {
    return getVisibleRows(content, totalLineCount, minLineY, maxLineY).map((line, index) => ({
      lineNumber: minLineY + index + 1,
      tokens: getTokens(tokenizedLines, minLineY + index, line),
      type: VisibleLineTypeValue.Normal,
    }))
  }

  const lines = getLines(content)
  const otherLines = getLines(otherContent)
  return getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions)
    .slice(minLineY, maxLineY)
    .map((visibleRow): VisibleLine => {
      if (visibleRow.hiddenLineCount !== undefined) {
        return {
          lineNumber: -1,
          tokens: [{ text: DiffStrings.hiddenLines(visibleRow.hiddenLineCount), type: '' }],
          type: VisibleLineTypeValue.Hidden,
        }
      }
      const inlineChange = side === 'left' ? visibleRow.leftChange : visibleRow.rightChange
      const type = inlineChange ? getVisibleLineType(inlineChange, side) : VisibleLineTypeValue.Normal
      const lineIndex = getInlineChangeLineIndex(inlineChange, side)
      const line = getLine(lines, lineIndex)
      const tokens = inlineChange && lineIndex >= 0 ? getTokens(tokenizedLines, lineIndex, line) : []
      const otherLineIndex = side === 'left' ? visibleRow.rightChange?.rightIndex : visibleRow.leftChange?.leftIndex
      const otherLine = typeof otherLineIndex === 'number' ? getLine(otherLines, otherLineIndex) : ''
      const sideClassName = side === 'left' ? ClassNames.DiffTokenRemoved : ClassNames.DiffTokenInserted
      const visibleTokens =
        otherContent && isPairedChange(visibleRow) ? applyChangedRanges(tokens, getChangedRanges(line, otherLine), sideClassName) : tokens
      return {
        lineNumber: lineIndex >= 0 ? lineIndex + 1 : -1,
        tokens: visibleTokens,
        type,
      }
    })
}
