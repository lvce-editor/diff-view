import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getActionButtonDom } from '../GetActionButtonDom/GetActionButtonDom.ts'

export const getSwapSidesButtonDom = (): readonly VirtualDomNode[] => {
  return getActionButtonDom({
    className: ClassNames.DiffEditorSwapSides,
    icon: ClassNames.DiffEditorIconSwapSides,
    label: DiffStrings.swapSides(),
    name: ActionName.SwapSides,
  })
}
