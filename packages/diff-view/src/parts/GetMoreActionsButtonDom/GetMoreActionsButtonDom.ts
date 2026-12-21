import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getActionButtonDom } from '../GetActionButtonDom/GetActionButtonDom.ts'

export const getMoreActionsButtonDom = (): readonly VirtualDomNode[] => {
  const [button, icon] = getActionButtonDom({
    className: ClassNames.DiffEditorMoreActions,
    icon: ClassNames.DiffEditorIconMoreActions,
    label: DiffStrings.moreActions(),
    name: ActionName.MoreActions,
  })
  return [{ ...button, 'aria-haspopup': 'menu' }, icon]
}
