import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getDiffModeToggleDom } from '../GetDiffModeToggleDom/GetDiffModeToggleDom.ts'
import { getOpenFileButtonDom } from '../GetOpenFileButtonDom/GetOpenFileButtonDom.ts'
import { getWhitespaceToggleDom } from '../GetWhitespaceToggleDom/GetWhitespaceToggleDom.ts'

const diffEditorButtonsNode: VirtualDomNode = {
  childCount: 3,
  className: ClassNames.DiffEditorButtons,
  type: VirtualDomElements.Div,
}

export const getDiffEditorButtonsDom = (diffMode: DiffMode, showWhitespace: boolean): readonly VirtualDomNode[] => {
  return [diffEditorButtonsNode, ...getOpenFileButtonDom(), ...getWhitespaceToggleDom(showWhitespace), ...getDiffModeToggleDom(diffMode)]
}
