import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'
import { getGutterDom } from './GetGutterDom/GetGutterDom.ts'
import { getRowsDom } from './GetRowsDom/GetRowsDom.ts'

export const getContentDomWithLineNumbers = (
  contentClassName: string,
  visibleLines: readonly VisibleLine[],
  rowsChildCount: number,
  rows: readonly VirtualDomNode[],
  itemHeight = 20,
  renderIndicators = true,
  rowLineCounts: readonly number[] = [],
): readonly VirtualDomNode[] => {
  return [
    {
      childCount: 2,
      className: mergeClassNames(ClassNames.DiffEditorContent, contentClassName),
      type: VirtualDomElements.Div,
    },
    ...getGutterDom(visibleLines, itemHeight, renderIndicators, rowLineCounts),
    ...getRowsDom(rowsChildCount, rows),
  ]
}
