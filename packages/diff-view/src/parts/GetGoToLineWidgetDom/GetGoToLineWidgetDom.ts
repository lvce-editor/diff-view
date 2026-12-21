import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getGoToLineTarget } from '../AcceptGoToLine/AcceptGoToLine.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { parseGoToLinePosition } from '../ParseGoToLinePosition/ParseGoToLinePosition.ts'

const goToLineWidgetNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.DiffGoToLineWidget,
  type: VirtualDomElements.Div,
}

const goToLineMessageNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffGoToLineMessage,
  type: VirtualDomElements.Div,
}

export const getGoToLineMessage = (state: DiffViewState): string => {
  const { contentRight, goToLineValue, rightEditor } = state
  const target = getGoToLineTarget(contentRight, goToLineValue)
  if (!target) {
    const lineCount = getLines(contentRight).length
    return DiffStrings.goToLineHint(rightEditor.cursorRowIndex + 1, rightEditor.cursorColumnIndex + 1, lineCount)
  }
  if (parseGoToLinePosition(goToLineValue)?.columnIndex === undefined) {
    return DiffStrings.goToLineTarget(target.rowIndex + 1)
  }
  return DiffStrings.goToLineAndCharacterTarget(target.rowIndex + 1, target.columnIndex + 1)
}

const getGoToLineWidgetDom = (state: DiffViewState): readonly VirtualDomNode[] => {
  const { goToLineValue } = state
  return [
    goToLineWidgetNode,
    {
      ariaLabel: DiffStrings.goToLine(),
      childCount: 0,
      className: ClassNames.DiffGoToLineInput,
      onInput: DomEventListenerFunctions.HandleGoToLineInput,
      placeholder: DiffStrings.goToLine(),
      type: VirtualDomElements.Input,
      value: goToLineValue,
    },
    goToLineMessageNode,
    text(getGoToLineMessage(state)),
  ]
}

// The widget floats over the diff as the last child of the root, so the rows keep their layout.
export const withGoToLineWidgetDom = (state: DiffViewState, dom: readonly VirtualDomNode[]): readonly VirtualDomNode[] => {
  const { goToLineVisible } = state
  if (!goToLineVisible || dom.length === 0) {
    return dom
  }
  const [root, ...rest] = dom
  return [{ ...root, childCount: root.childCount + 1 }, ...rest, ...getGoToLineWidgetDom(state)]
}
