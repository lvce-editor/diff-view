import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

/**
Tells the editor group whether the diff tab has unsaved changes, so that it shows or clears
the tab's dirty marker. Only a change of the modified flag is sent.
*/
export const notifyModifiedStatus = async (wasModified: boolean, state: DiffViewState): Promise<void> => {
  const { modified, uri } = state
  if (wasModified === modified || !uri) {
    return
  }
  await RendererWorker.handleModifiedStatusChange(uri, modified)
}

type StateCommand<Args extends readonly unknown[]> = (state: DiffViewState, ...args: Args) => DiffViewState | Promise<DiffViewState>

// Wraps a command that can change the modified side so that the tab's dirty marker follows it.
export const withModifiedStatus = <Args extends readonly unknown[]>(
  command: StateCommand<Args>,
): ((state: DiffViewState, ...args: Args) => Promise<DiffViewState>) => {
  return async (state: DiffViewState, ...args: Args): Promise<DiffViewState> => {
    const { modified } = state
    const newState = await command(state, ...args)
    await notifyModifiedStatus(modified, newState)
    return newState
  }
}
