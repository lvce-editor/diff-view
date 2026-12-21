import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

// Opens the modified (right) file in a normal editor with the cursor on the diff view's cursor
// position. rightEditor tracks document positions in the modified file in both diff modes.
export const openFile = async (state: DiffViewState): Promise<DiffViewState> => {
  const { rightEditor, uriRight } = state
  if (!uriRight) {
    return state
  }
  const { cursorColumnIndex, cursorRowIndex } = rightEditor
  await RendererWorker.openUri(uriRight, true, {
    endColumnIndex: cursorColumnIndex,
    endRowIndex: cursorRowIndex,
    startColumnIndex: cursorColumnIndex,
    startRowIndex: cursorRowIndex,
  })
  return state
}
