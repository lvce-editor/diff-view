import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getInlineDiffLineNumberText } from '../GetInlineDiffLineNumberText/GetInlineDiffLineNumberText.ts'
import { getLineNumberClassName } from '../GetLineNumberClassName/GetLineNumberClassName.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const lineNumberColumnDom: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorLineNumberColumn,
  type: VirtualDomElements.Div,
}

const getLineNumberRowClassName = (row: InlineDiffRow): string =>
  mergeClassNames(getLineNumberClassName(row.type), ClassNames.DiffEditorLineNumberRow)

// One row per diff row, holding an original and a modified column. The row keeps the type class
// (background, accent border, color), and each column holds one number.
export const getInlineDiffLineNumberDom = (row: InlineDiffRow): readonly VirtualDomNode[] => {
  const lineNumberText = getInlineDiffLineNumberText(row)
  return [
    {
      childCount: 2,
      className: getLineNumberRowClassName(row),
      type: VirtualDomElements.Div,
    },
    lineNumberColumnDom,
    text(lineNumberText.left),
    lineNumberColumnDom,
    text(lineNumberText.right),
  ]
}
