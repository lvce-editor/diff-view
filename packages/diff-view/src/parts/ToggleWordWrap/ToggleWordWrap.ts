import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { setWordWrap } from '../SetWordWrap/SetWordWrap.ts'

// Flips word wrap for the open diff, as Alt+Z does in VS Code. Reuses setWordWrap so scroll and visible lines are recomputed the same way.
export const toggleWordWrap = (state: DiffViewState): DiffViewState => {
  const { wordWrap } = state
  return setWordWrap(state, !wordWrap)
}
