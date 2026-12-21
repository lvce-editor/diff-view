import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

// Icon-only button next to the revert action. Its icon is a CSS pseudo-element, so row text is unchanged.
// The name carries the hunk index for handleClickAction.
export const getStageBlockDom = (hunkIndex: number): VirtualDomNode => {
  return {
    ariaLabel: DiffStrings.stageBlock(),
    childCount: 0,
    className: ClassNames.DiffEditorStageBlock,
    name: `${ActionName.StageBlock}:${hunkIndex}`,
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: DiffStrings.stageBlock(),
    type: VirtualDomElements.Button,
  }
}
