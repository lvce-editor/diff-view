import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

export const getOpenFileButtonDom = (): readonly VirtualDomNode[] => {
  const label = DiffStrings.openFile()
  return [
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: label,
      type: VirtualDomElements.Button,
    },
    text(label),
  ]
}
