import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getRightOffset } from '../GetRightOffset/GetRightOffset.ts'
import { setContentRight } from '../SetContentRight/SetContentRight.ts'

export const deleteRight = (state: DiffViewState): DiffViewState => {
  // If there is an active input buffer, let applyEditInput handle changes via HandleInput
  if (state.inputValue || state.renderModeRight !== 'text' || state.errorRightMessage) {
    return state
  }
  const offset = getRightOffset(state)
  if (offset >= state.contentRight.length) {
    return state
  }
  const contentRight = state.contentRight.slice(0, offset) + state.contentRight.slice(offset + 1)
  return setContentRight(state, contentRight, '', state.rightEditor)
}
