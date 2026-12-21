import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaRoles, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getCollapseUnchangedToggleDom } from '../GetCollapseUnchangedToggleDom/GetCollapseUnchangedToggleDom.ts'
import { getDiffModeToggleDom } from '../GetDiffModeToggleDom/GetDiffModeToggleDom.ts'
import { getMoreActionsButtonDom } from '../GetMoreActionsButtonDom/GetMoreActionsButtonDom.ts'
import { getOpenFileButtonDom } from '../GetOpenFileButtonDom/GetOpenFileButtonDom.ts'
import { getSwapSidesButtonDom } from '../GetSwapSidesButtonDom/GetSwapSidesButtonDom.ts'
import { getWhitespaceToggleDom } from '../GetWhitespaceToggleDom/GetWhitespaceToggleDom.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const diffEditorActionsClassName = mergeClassNames(ClassNames.Actions, ClassNames.DiffEditorActions)

const getDiffEditorActionsNode = (): VirtualDomNode => ({
  ariaLabel: DiffStrings.diffEditorActions(),
  childCount: 6,
  className: diffEditorActionsClassName,
  role: AriaRoles.ToolBar,
  type: VirtualDomElements.Div,
})

// The actions are rendered into the editor group header, outside of the text area.
export const getDiffEditorActionsDom = (diffMode: DiffMode, showWhitespace: boolean, hideUnchangedRegions = false): readonly VirtualDomNode[] => {
  return [
    getDiffEditorActionsNode(),
    ...getOpenFileButtonDom(),
    ...getSwapSidesButtonDom(),
    ...getCollapseUnchangedToggleDom(hideUnchangedRegions),
    ...getWhitespaceToggleDom(showWhitespace),
    ...getDiffModeToggleDom(diffMode),
    ...getMoreActionsButtonDom(),
  ]
}
