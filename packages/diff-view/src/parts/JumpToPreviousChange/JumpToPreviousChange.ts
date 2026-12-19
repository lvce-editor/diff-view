import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { jumpToChange } from '../JumpToChange/JumpToChange.ts'

export const jumpToPreviousChange = (state: DiffViewState): DiffViewState => {
  return jumpToChange(state, 'previous')
}
