import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getLineNumberClassName } from '../GetLineNumberClassName/GetLineNumberClassName.ts'
import { VisibleLineType, type VisibleLine } from '../VisibleLine/VisibleLine.ts'

// Minus sign (U+2212), matching the VS Code diff editor indicator.
const deletionIndicator = '\u{2212}'
const insertionIndicator = '+'

const indicatorDom: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorLineNumberIndicator,
  type: VirtualDomElements.Div,
}

const getIndicatorText = (type: VisibleLine['type']): string | undefined => {
  if (type === VisibleLineType.Removed) {
    return deletionIndicator
  }
  if (type === VisibleLineType.Added) {
    return insertionIndicator
  }
  return undefined
}

export const getLineNumberDom = (
  lineNumber: number,
  type: VisibleLine['type'] = VisibleLineType.Normal,
  renderIndicators = true,
): readonly VirtualDomNode[] => {
  const indicatorText = lineNumber === -1 || !renderIndicators ? undefined : getIndicatorText(type)

  if (indicatorText === undefined) {
    return [
      {
        childCount: 1,
        className: getLineNumberClassName(type),
        type: VirtualDomElements.Div,
      },
      text(lineNumber === -1 ? '' : String(lineNumber)),
    ]
  }

  // The line-number cell is a grid: the number fills the first column and the +/- indicator sits in its own
  // fixed 16px second column. Context rows leave that column empty, so the numbers stay aligned.
  return [
    {
      childCount: 2,
      className: getLineNumberClassName(type),
      type: VirtualDomElements.Div,
    },
    text(String(lineNumber)),
    indicatorDom,
    text(indicatorText),
  ]
}
