import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { getContentDomWithLineNumbers } from '../GetContentDomWithLineNumbers/GetContentDomWithLineNumbers.ts'
import { getContentDomWithoutLineNumbers } from '../GetContentDomWithoutLineNumbers/GetContentDomWithoutLineNumbers.ts'
import { getErrorDom } from '../GetErrorDom/GetErrorDom.ts'
import { getHorizontalScrollBarDom } from '../GetHorizontalScrollBarDom/GetHorizontalScrollBarDom.ts'
import { getVisibleLines } from '../GetVisibleLines/GetVisibleLines.ts'
import { getVisibleLinesDom } from '../GetVisibleLinesDom/GetVisibleLinesDom.ts'

export const getContentDom = (
  contentClassName: string,
  content: string,
  errorMessage: string,
  errorCodeFrame: string,
  errorStack: string,
  allowedLinkSchemes: readonly string[],
  lineNumbers: boolean,
  totalLineCount: number,
  minLineY: number,
  maxLineY: number,
  inlineChanges: readonly InlineDiffChange[],
  side: 'left' | 'right',
  tokenizedLines: readonly TokenizedLine[] = [],
  visibleLines: readonly VisibleLine[] = [],
  itemHeight = 20,
  revertRows: readonly (number | undefined)[] = [],
  searchRanges: readonly (readonly HighlightRange[] | undefined)[] = [],
  renderIndicators = true,
  rowLineCounts: readonly number[] = [],
): readonly VirtualDomNode[] => {
  if (errorMessage) {
    return getErrorDom(contentClassName, errorMessage, errorCodeFrame, errorStack, allowedLinkSchemes)
  }
  const lines =
    visibleLines.length > 0 ? visibleLines : getVisibleLines(content, '', totalLineCount, inlineChanges, minLineY, maxLineY, side, tokenizedLines)
  // searchRanges is indexed by visible row, like lines.
  const rows = getVisibleLinesDom(lines, revertRows, searchRanges, rowLineCounts)
  const rowsChildCount = lines.length

  const [contentNode, ...rest] = lineNumbers
    ? getContentDomWithLineNumbers(contentClassName, lines, rowsChildCount, rows, itemHeight, renderIndicators, rowLineCounts)
    : getContentDomWithoutLineNumbers(contentClassName, rowsChildCount, rows)
  return [
    {
      ...contentNode,
      childCount: contentNode.childCount + 1,
    },
    ...rest,
    ...getHorizontalScrollBarDom(side),
  ]
}
