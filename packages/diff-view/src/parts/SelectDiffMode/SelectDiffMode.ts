import type { DiffMode, DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { setDiffMode } from '../SetDiffMode/SetDiffMode.ts'

// A mode picked by the user, so later resizes keep it instead of switching automatically.
export const selectDiffMode = (state: DiffViewState, diffMode: DiffMode): DiffViewState => {
  return setDiffMode({ ...state, diffModeExplicit: true }, diffMode)
}
