import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getActionButtonDom } from '../GetActionButtonDom/GetActionButtonDom.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

/* eslint-disable  sonarjs/no-selector-parameter */
const getLabel = (hideUnchangedRegions: boolean): string => {
  return hideUnchangedRegions ? DiffStrings.showUnchangedRegions() : DiffStrings.collapseUnchangedRegions()
}

const activeClassName = mergeClassNames(ClassNames.DiffEditorCollapseUnchangedToggle, ClassNames.DiffEditorCollapseUnchangedToggleActive)

export const getCollapseUnchangedToggleDom = (hideUnchangedRegions: boolean): readonly VirtualDomNode[] => {
  return getActionButtonDom({
    className: hideUnchangedRegions ? activeClassName : ClassNames.DiffEditorCollapseUnchangedToggle,
    icon: ClassNames.MaskIconCollapseAll,
    label: getLabel(hideUnchangedRegions),
    name: ActionName.ToggleCollapseUnchangedRegions,
    pressed: hideUnchangedRegions,
  })
}
