import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { selectDiffMode } from '../SelectDiffMode/SelectDiffMode.ts'

export const toggleDiffMode = (state: DiffViewState): DiffViewState => {
  const nextDiffMode = state.diffMode === 'inline' ? 'side-by-side' : 'inline'
  return selectDiffMode(state, nextDiffMode)
}
