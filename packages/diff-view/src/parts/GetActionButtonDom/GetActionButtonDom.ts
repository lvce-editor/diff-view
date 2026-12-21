import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

export interface ActionButton {
  readonly className: string
  readonly icon: string
  readonly label: string
  readonly name: string
  // Only toggle buttons have a pressed state.
  readonly pressed?: boolean
}

export const getActionButtonDom = ({ className, icon, label, name, pressed }: ActionButton): readonly VirtualDomNode[] => {
  return [
    {
      ariaLabel: label,
      childCount: 1,
      className: mergeClassNames(ClassNames.IconButton, className),
      name,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: label,
      type: VirtualDomElements.Button,
      ...(pressed !== undefined && { 'aria-pressed': String(pressed) }),
    },
    {
      childCount: 0,
      className: mergeClassNames(ClassNames.MaskIcon, icon),
      type: VirtualDomElements.Div,
    },
  ]
}
