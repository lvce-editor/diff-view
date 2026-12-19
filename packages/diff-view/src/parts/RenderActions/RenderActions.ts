import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as DiffViewStates from '../DiffViewStates/DiffViewStates.ts'
import { getDiffEditorActionsDom } from '../GetDiffEditorActionsDom/GetDiffEditorActionsDom.ts'

export const renderActions2 = (uid: number): readonly VirtualDomNode[] => {
  const { newState } = DiffViewStates.get(uid)
  const { diffMode, hideUnchangedRegions, showWhitespace } = newState
  return getDiffEditorActionsDom(diffMode, showWhitespace, hideUnchangedRegions)
}
