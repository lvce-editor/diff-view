import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

/* eslint-disable  sonarjs/no-selector-parameter */
const getLabel = (hideUnchangedRegions: boolean): string => {
  return hideUnchangedRegions ? DiffStrings.showUnchangedRegions() : DiffStrings.collapseUnchangedRegions()
}

const activeClassName = mergeClassNames(ClassNames.DiffEditorCollapseUnchangedToggle, ClassNames.DiffEditorCollapseUnchangedToggleActive)

export const getCollapseUnchangedToggleDom = (hideUnchangedRegions: boolean): readonly VirtualDomNode[] => {
  const label = getLabel(hideUnchangedRegions)
  const className = hideUnchangedRegions ? activeClassName : ClassNames.DiffEditorCollapseUnchangedToggle
  return [
    {
      childCount: 1,
      className,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: label,
      type: VirtualDomElements.Button,
    },
    text(label),
  ]
}
