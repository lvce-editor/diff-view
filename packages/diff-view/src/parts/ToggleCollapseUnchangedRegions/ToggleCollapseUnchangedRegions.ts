import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { setHideUnchangedRegions } from '../SetHideUnchangedRegions/SetHideUnchangedRegions.ts'

export const toggleCollapseUnchangedRegions = (state: DiffViewState): DiffViewState => {
  const { hideUnchangedRegions } = state
  return setHideUnchangedRegions(state, !hideUnchangedRegions)
}
