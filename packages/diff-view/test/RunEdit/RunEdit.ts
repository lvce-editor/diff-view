import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../../src/parts/DiffViewState/DiffViewState.ts'
import type { TextEdit } from '../../src/parts/EditCommand/EditCommand.ts'
import { runEditCommand } from '../../src/parts/EditCommand/EditCommand.ts'

export interface StateStore {
  readonly context: AsyncCommandContext<DiffViewState>
  readonly getState: () => DiffViewState
  readonly setState: (state: DiffViewState) => void
}

/**
Creates a command context that behaves like the viewlet registry: updates always apply to the latest state.
*/
export const createStateStore = (initialState: DiffViewState): StateStore => {
  let current = initialState
  const getState = (): DiffViewState => current
  const setState = (state: DiffViewState): void => {
    current = state
  }
  return {
    context: {
      getState,
      updateState: async (updater): Promise<DiffViewState> => {
        current = updater(current)
        return current
      },
    },
    getState,
    setState,
  }
}

/**
Runs an edit command like the registry does and returns the final state.
*/
export const runEdit = async <Args extends readonly unknown[]>(state: DiffViewState, edit: TextEdit<Args>, ...args: Args): Promise<DiffViewState> => {
  const store = createStateStore(state)
  await runEditCommand(store.context, edit, ...args)
  return store.getState()
}
