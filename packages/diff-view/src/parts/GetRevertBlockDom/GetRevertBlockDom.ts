import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

// Icon-only button rendered inside a row. Its arrow is a CSS pseudo-element, so row text is unchanged.
// The name carries the hunk index for handleClickAction.
export const getRevertBlockDom = (hunkIndex: number): VirtualDomNode => {
  return {
    ariaLabel: DiffStrings.revertBlock(),
    childCount: 0,
    className: ClassNames.DiffEditorRevertBlock,
    name: `${ActionName.RevertBlock}:${hunkIndex}`,
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: DiffStrings.revertBlock(),
    type: VirtualDomElements.Button,
  }
}
