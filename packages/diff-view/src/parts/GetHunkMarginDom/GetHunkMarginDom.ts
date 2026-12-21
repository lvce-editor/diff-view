import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getRevertBlockDom } from '../GetRevertBlockDom/GetRevertBlockDom.ts'
import { getStageBlockDom } from '../GetStageBlockDom/GetStageBlockDom.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

export const getHunkMarginRowClassName = (relativeRow: number): string => {
  return `DiffEditorHunkRow-${relativeRow}`
}

export const getHunkMarginDom = (revertRows: readonly (number | undefined)[]): readonly VirtualDomNode[] => {
  const children: VirtualDomNode[] = []
  for (const [relativeRow, hunkIndex] of revertRows.entries()) {
    if (hunkIndex === undefined) {
      continue
    }
    const rowClassName = getHunkMarginRowClassName(relativeRow)
    const revertDom = getRevertBlockDom(hunkIndex)
    const stageDom = getStageBlockDom(hunkIndex)
    children.push(
      { ...revertDom, className: mergeClassNames(revertDom.className, rowClassName) },
      { ...stageDom, className: mergeClassNames(stageDom.className, rowClassName) },
    )
  }
  return [
    {
      childCount: children.length,
      className: ClassNames.DiffEditorHunkMargin,
      type: VirtualDomElements.Div,
    },
    ...children,
  ]
}
