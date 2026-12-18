import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { getHighlightedTokensDom } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import { getHunkActionsDom } from '../GetHunkActionsDom/GetHunkActionsDom.ts'
import { getInlineDiffRowClassName } from '../GetInlineDiffRowClassName/GetInlineDiffRowClassName.ts'
import { getTokens } from '../GetVisibleLines/GetTokens/GetTokens.ts'

export const getInlineDiffRowDom = (
  row: InlineDiffRow,
  tokenizedLine?: TokenizedLine,
  revertHunkIndex?: number,
  searchRanges: readonly HighlightRange[] = [],
): readonly VirtualDomNode[] => {
  const className = getInlineDiffRowClassName(row)
  const tokens = getTokens(tokenizedLine ? [tokenizedLine] : [], 0, row.text)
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
