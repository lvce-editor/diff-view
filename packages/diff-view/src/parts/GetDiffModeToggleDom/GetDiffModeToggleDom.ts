import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getActionButtonDom } from '../GetActionButtonDom/GetActionButtonDom.ts'

// The button shows the mode it switches to.
const getTargetLabel = (diffMode: DiffMode): string => {
  return diffMode === 'inline' ? DiffStrings.sideBySide() : DiffStrings.inline()
}

const getIcon = (diffMode: DiffMode): string => {
  return diffMode === 'inline' ? ClassNames.MaskIconSplitHorizontal : ClassNames.DiffEditorIconInline
}

export const getDiffModeToggleDom = (diffMode: DiffMode): readonly VirtualDomNode[] => {
  return getActionButtonDom({
    className: ClassNames.DiffEditorModeToggle,
    icon: getIcon(diffMode),
    label: DiffStrings.switchToDiff(getTargetLabel(diffMode)),
    name: ActionName.ToggleDiffMode,
  })
}
