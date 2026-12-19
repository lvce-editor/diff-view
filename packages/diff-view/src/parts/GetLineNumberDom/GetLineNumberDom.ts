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

  // Changed rows get a +/- indicator. It is absolutely positioned, so the number stays in place.
  return [
    {
      childCount: 2,
      className: getLineNumberClassName(type),
      type: VirtualDomElements.Div,
    },
    indicatorDom,
    text(indicatorText),
    text(String(lineNumber)),
  ]
}
