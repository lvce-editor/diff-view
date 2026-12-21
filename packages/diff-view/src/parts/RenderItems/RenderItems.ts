import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as GetDiffEditorDom from '../GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'

export const renderItems = (
  oldState: DiffViewState,
  newState: DiffViewState,
): readonly [typeof ViewletCommand.SetDom2, number, readonly VirtualDomNode[]] => {
  const { id, initial } = newState
  if (initial) {
    return [ViewletCommand.SetDom2, id, []]
  }
  const dom = GetDiffEditorDom.getDiffEditorVirtualDom(newState)
  return [ViewletCommand.SetDom2, id, dom]
}
