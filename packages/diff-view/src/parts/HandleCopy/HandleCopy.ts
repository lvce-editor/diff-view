import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getSelectedText } from '../GetSelectedText/GetSelectedText.ts'

// Copies the selection of the focused side (Ctrl+C, context menu Copy) from the diff state; see getSelectedText.
export const handleCopy = async (state: DiffViewState): Promise<DiffViewState> => {
  const text = getSelectedText(state)
  if (text) {
    await RendererWorker.writeClipBoardText(text)
  }
  return state
}
