import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { VisibleLine } from '../../VisibleLine/VisibleLine.ts'
import * as ClassNames from '../../ClassNames/ClassNames.ts'
import { getHighlightedTokensDom } from '../../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import { getHunkActionsDom } from '../../GetHunkActionsDom/GetHunkActionsDom.ts'
import { getRowLinesClassName } from '../../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { mergeClassNames } from '../../MergeClassNames/MergeClassNames.ts'
import { VisibleLineType } from '../../VisibleLine/VisibleLine.ts'
import { getRowClassName } from '../GetRowClassName/GetRowClassName.ts'

const lineMissingClassName = mergeClassNames(ClassNames.EditorRow, ClassNames.DiffEditorLineMissing)
const hiddenLinesClassName = mergeClassNames(ClassNames.EditorRow, ClassNames.DiffEditorHiddenLines)

const getClassName = (line: VisibleLine): string => {
  if (line.type === VisibleLineType.Hidden) {
    return hiddenLinesClassName
  }
  if (line.lineNumber === -1) {
    return lineMissingClassName
  }
  return getRowClassName(line.type)
}

const emptyTokensDom = { childCount: 1, dom: [text('')] }

export const getLineDom = (
  line: VisibleLine,
  revertHunkIndex?: number,
  searchRanges: readonly HighlightRange[] = [],
  lineCount = 1,
): readonly VirtualDomNode[] => {
  const { childCount: tokenChildCount, dom: tokenChildren } =
    line.tokens.length === 0 ? emptyTokensDom : getHighlightedTokensDom(line.tokens, searchRanges)
  const actions = getHunkActionsDom(revertHunkIndex)
  const children = [...actions, ...tokenChildren]
  const childCount = tokenChildCount + actions.length
  const className = mergeClassNames(getClassName(line), getRowLinesClassName(lineCount))
  return [
    {
      childCount,
      className,
      type: VirtualDomElements.Div,
    },
    ...children,
  ]
}
