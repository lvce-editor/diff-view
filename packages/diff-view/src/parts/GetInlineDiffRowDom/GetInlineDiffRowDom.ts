import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { getInlineDiffRowClassName } from '../GetInlineDiffRowClassName/GetInlineDiffRowClassName.ts'
import { getRevertBlockDom } from '../GetRevertBlockDom/GetRevertBlockDom.ts'
import { getTokens } from '../GetVisibleLines/GetTokens/GetTokens.ts'
import { getTokenDom } from '../GetVisibleLinesDom/GetTokenDom/GetTokenDom.ts'

export const getInlineDiffRowDom = (row: InlineDiffRow, tokenizedLine?: TokenizedLine, revertHunkIndex?: number): readonly VirtualDomNode[] => {
  const className = getInlineDiffRowClassName(row)
  const tokens = getTokens(tokenizedLine ? [tokenizedLine] : [], 0, row.text)
  const revertDom = revertHunkIndex === undefined ? [] : [getRevertBlockDom(revertHunkIndex)]
  return [
    {
      childCount: tokens.length + revertDom.length,
      className,
      type: VirtualDomElements.Div,
    },
    ...revertDom,
    ...tokens.flatMap(getTokenDom),
  ]
}
