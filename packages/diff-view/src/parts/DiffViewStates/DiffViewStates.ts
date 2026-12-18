import type { StateTuple } from '@lvce-editor/viewlet-registry'
import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

const registry = ViewletRegistry.create<DiffViewState>()

export const { get } = registry
export const { getCommandIds } = registry
export const { getKeys } = registry
export const { registerCommands } = registry
export const { set } = registry
export const { wrapAsyncCommand } = registry
export const { wrapCommand } = registry

export const clear = (): void => {
  registry.clear()
}

/**
The registry types `get` as always defined, but it returns undefined for unknown or disposed uids.
*/
export const getOptional = (uid: number): StateTuple<DiffViewState> | undefined => {
  return registry.get(uid)
}
