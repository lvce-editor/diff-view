import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../../src/parts/DiffViewState/DiffViewState.ts'
import type { TextEdit } from '../../src/parts/EditCommand/EditCommand.ts'
import { runEditCommandWith } from '../../src/parts/EditCommand/EditCommand.ts'
import { updateEditDecorations } from '../../src/parts/EditDecorationScheduler/EditDecorationScheduler.ts'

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
Runs an edit command and starts its re-diff right away instead of after the typing delay.
Resolves when the re-diff has finished.
*/
export const runEditCommandNow = async <Args extends readonly unknown[]>(
  context: AsyncCommandContext<DiffViewState>,
  edit: TextEdit<Args>,
  ...args: Args
): Promise<void> => {
  let decorations: Promise<boolean> | undefined
  await runEditCommandWith(
    context,
    (scheduledContext, edited) => {
      decorations = updateEditDecorations(scheduledContext, edited)
    },
    edit,
    ...args,
  )
  await decorations
}

/**
Runs an edit command like the registry does, including its re-diff, and returns the final state.
*/
export const runEdit = async <Args extends readonly unknown[]>(state: DiffViewState, edit: TextEdit<Args>, ...args: Args): Promise<DiffViewState> => {
  const store = createStateStore(state)
  await runEditCommandNow(store.context, edit, ...args)
  return store.getState()
}
