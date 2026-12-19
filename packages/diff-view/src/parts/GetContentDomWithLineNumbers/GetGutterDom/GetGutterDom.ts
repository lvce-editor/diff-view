import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleLine } from '../../VisibleLine/VisibleLine.ts'
import * as ClassNames from '../../ClassNames/ClassNames.ts'
import { getEmptyLineNumberDom } from '../../GetEmptyLineNumberDom/GetEmptyLineNumberDom.ts'
import { getLineNumberDom } from '../../GetLineNumberDom/GetLineNumberDom.ts'
import { getRowLinesClassName } from '../../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { mergeClassNames } from '../../MergeClassNames/MergeClassNames.ts'

// rowLineCounts holds the visual line counts of wrapped rows; it is empty without word wrap.
export const getGutterDom = (
  visibleLines: readonly VisibleLine[],
  itemHeight: number,
  renderIndicators = true,
  rowLineCounts: readonly number[] = [],
): readonly VirtualDomNode[] => {
  const children: VirtualDomNode[] = []
  let childCount = 0
  let emptyLineCount = 0

  for (const [index, line] of visibleLines.entries()) {
    const lineCount = rowLineCounts[index] ?? 1
    if (line.lineNumber === -1) {
      emptyLineCount += lineCount
      continue
    }
    if (emptyLineCount > 0) {
      children.push(getEmptyLineNumberDom(emptyLineCount, itemHeight))
      childCount++
      emptyLineCount = 0
    }
    const [lineNumberNode, ...lineNumberChildren] = getLineNumberDom(line.lineNumber, line.type, renderIndicators)
    children.push({ ...lineNumberNode, className: mergeClassNames(lineNumberNode.className, getRowLinesClassName(lineCount)) }, ...lineNumberChildren)
    childCount++
  }

  if (emptyLineCount > 0) {
    children.push(getEmptyLineNumberDom(emptyLineCount, itemHeight))
    childCount++
  }

  return [
    {
      childCount,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    ...children,
  ]
}
