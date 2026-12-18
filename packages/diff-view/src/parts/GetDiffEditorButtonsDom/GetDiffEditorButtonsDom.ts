import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getCollapseUnchangedToggleDom } from '../GetCollapseUnchangedToggleDom/GetCollapseUnchangedToggleDom.ts'
import { getDiffModeToggleDom } from '../GetDiffModeToggleDom/GetDiffModeToggleDom.ts'
import { getOpenFileButtonDom } from '../GetOpenFileButtonDom/GetOpenFileButtonDom.ts'
import { getSwapSidesButtonDom } from '../GetSwapSidesButtonDom/GetSwapSidesButtonDom.ts'
import { getWhitespaceToggleDom } from '../GetWhitespaceToggleDom/GetWhitespaceToggleDom.ts'

const diffEditorButtonsNode: VirtualDomNode = {
  childCount: 5,
  className: ClassNames.DiffEditorButtons,
  type: VirtualDomElements.Div,
}

export const getDiffEditorButtonsDom = (diffMode: DiffMode, showWhitespace: boolean, hideUnchangedRegions = false): readonly VirtualDomNode[] => {
  return [
    diffEditorButtonsNode,
    ...getOpenFileButtonDom(),
    ...getSwapSidesButtonDom(),
    ...getCollapseUnchangedToggleDom(hideUnchangedRegions),
    ...getWhitespaceToggleDom(showWhitespace),
    ...getDiffModeToggleDom(diffMode),
  ]
}
