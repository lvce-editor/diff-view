import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaRoles, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getCollapseUnchangedToggleDom } from '../GetCollapseUnchangedToggleDom/GetCollapseUnchangedToggleDom.ts'
import { getDiffModeToggleDom } from '../GetDiffModeToggleDom/GetDiffModeToggleDom.ts'
import { getOpenFileButtonDom } from '../GetOpenFileButtonDom/GetOpenFileButtonDom.ts'
import { getSwapSidesButtonDom } from '../GetSwapSidesButtonDom/GetSwapSidesButtonDom.ts'
import { getWhitespaceToggleDom } from '../GetWhitespaceToggleDom/GetWhitespaceToggleDom.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const diffEditorActionsNode: VirtualDomNode = {
  childCount: 5,
  className: mergeClassNames(ClassNames.Actions, ClassNames.DiffEditorActions),
  role: AriaRoles.ToolBar,
  type: VirtualDomElements.Div,
}

// The actions are rendered into the editor group header, outside of the text area.
export const getDiffEditorActionsDom = (diffMode: DiffMode, showWhitespace: boolean, hideUnchangedRegions = false): readonly VirtualDomNode[] => {
  return [
    diffEditorActionsNode,
    ...getOpenFileButtonDom(),
    ...getSwapSidesButtonDom(),
    ...getCollapseUnchangedToggleDom(hideUnchangedRegions),
    ...getWhitespaceToggleDom(showWhitespace),
    ...getDiffModeToggleDom(diffMode),
  ]
}
