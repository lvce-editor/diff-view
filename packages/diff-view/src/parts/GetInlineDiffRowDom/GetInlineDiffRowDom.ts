import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { VisibleLineToken } from '../VisibleLine/VisibleLine.ts'
import { applyChangedRanges } from '../ApplyChangedRanges/ApplyChangedRanges.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getChangedRanges } from '../GetChangedRanges/GetChangedRanges.ts'
import { getHighlightedTokensDom } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import { getHunkActionsDom } from '../GetHunkActionsDom/GetHunkActionsDom.ts'
import { getInlineDiffRowClassName } from '../GetInlineDiffRowClassName/GetInlineDiffRowClassName.ts'
import { getTokens } from '../GetVisibleLines/GetTokens/GetTokens.ts'
import { InlineDiffRowType } from '../InlineDiffRowType/InlineDiffRowType.ts'

// Highlights the characters that differ from the paired row, like the side-by-side panes do.
const getChangedTokens = (row: InlineDiffRow, tokens: readonly VisibleLineToken[], pairedText: string | undefined): readonly VisibleLineToken[] => {
  if (pairedText === undefined) {
    return tokens
  }
  if (row.type === InlineDiffRowType.Deletion) {
    return applyChangedRanges(tokens, getChangedRanges(row.text, pairedText), ClassNames.DiffTokenRemoved)
  }
  if (row.type === InlineDiffRowType.Insertion) {
    return applyChangedRanges(tokens, getChangedRanges(row.text, pairedText), ClassNames.DiffTokenInserted)
  }
  return tokens
}

export const getInlineDiffRowDom = (
  row: InlineDiffRow,
  tokenizedLine?: TokenizedLine,
  revertHunkIndex?: number,
  searchRanges: readonly HighlightRange[] = [],
  pairedText?: string,
): readonly VirtualDomNode[] => {
  const className = getInlineDiffRowClassName(row)
  const tokens = getChangedTokens(row, getTokens(tokenizedLine ? [tokenizedLine] : [], 0, row.text), pairedText)
  const { childCount: tokenChildCount, dom: tokensDom } = getHighlightedTokensDom(tokens, searchRanges)
  const revertDom = getHunkActionsDom(revertHunkIndex)
  return [
    {
      childCount: tokenChildCount + revertDom.length,
      className,
      type: VirtualDomElements.Div,
    },
    ...revertDom,
    ...tokensDom,
  ]
}
