import { AriaRoles } from '@lvce-editor/constants'
import { text, VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'

const messageNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorReadOnlyMessage,
  role: AriaRoles.Alert,
  type: VirtualDomElements.Div,
}

// Positioned at the cursor of the original side by RenderCss.
export const getReadOnlyMessageDom = (visible: boolean): readonly VirtualDomNode[] => {
  if (!visible) {
    return []
  }
  return [messageNode, text(DiffStrings.cannotEditInReadOnlyEditor())]
}
