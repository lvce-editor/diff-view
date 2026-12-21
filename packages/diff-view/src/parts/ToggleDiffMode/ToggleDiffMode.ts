import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { saveRenderSideBySide } from '../RenderSideBySide/RenderSideBySide.ts'
import { selectDiffMode } from '../SelectDiffMode/SelectDiffMode.ts'

export const toggleDiffMode = async (state: DiffViewState): Promise<DiffViewState> => {
  const nextDiffMode = state.diffMode === 'inline' ? 'side-by-side' : 'inline'
  const nextState = selectDiffMode(state, nextDiffMode)
  await saveRenderSideBySide(nextDiffMode)
  return nextState
}
