import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleLine } from '../../VisibleLine/VisibleLine.ts'
import * as ClassNames from '../../ClassNames/ClassNames.ts'
import { getHunkActionsDom } from '../../GetHunkActionsDom/GetHunkActionsDom.ts'
import { mergeClassNames } from '../../MergeClassNames/MergeClassNames.ts'
import { VisibleLineType } from '../../VisibleLine/VisibleLine.ts'
import { getRowClassName } from '../GetRowClassName/GetRowClassName.ts'
import { getTokenDom } from '../GetTokenDom/GetTokenDom.ts'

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

export const getLineDom = (line: VisibleLine, revertHunkIndex?: number): readonly VirtualDomNode[] => {
  const tokenChildren = line.tokens.length === 0 ? [text('')] : line.tokens.flatMap(getTokenDom)
  const tokenChildCount = line.tokens.length === 0 ? 1 : line.tokens.length
  const actions = getHunkActionsDom(revertHunkIndex)
  const children = [...actions, ...tokenChildren]
  const childCount = tokenChildCount + actions.length
  const className = getClassName(line)
  return [
    {
      childCount,
      className,
      type: VirtualDomElements.Div,
    },
    ...children,
  ]
}
