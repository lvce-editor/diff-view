import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getActionButtonDom } from '../GetActionButtonDom/GetActionButtonDom.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

/* eslint-disable  sonarjs/no-selector-parameter */
const getLabel = (showWhitespace: boolean): string => {
  return showWhitespace ? DiffStrings.hideWhitespace() : DiffStrings.showWhitespace()
}

const activeWhitespaceToggleClassName = mergeClassNames(ClassNames.DiffEditorWhitespaceToggle, ClassNames.DiffEditorWhitespaceToggleActive)

export const getWhitespaceToggleDom = (showWhitespace: boolean): readonly VirtualDomNode[] => {
  return getActionButtonDom({
    className: showWhitespace ? activeWhitespaceToggleClassName : ClassNames.DiffEditorWhitespaceToggle,
    icon: ClassNames.DiffEditorIconWhitespace,
    label: getLabel(showWhitespace),
    name: ActionName.ToggleWhitespace,
    pressed: showWhitespace,
  })
}
