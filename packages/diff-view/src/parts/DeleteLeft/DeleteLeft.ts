import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'
import { getRightOffset } from '../GetRightOffset/GetRightOffset.ts'
import { setContentRight } from '../SetContentRight/SetContentRight.ts'

export const deleteLeft = (state: DiffViewState): DiffViewState => {
  if (state.inputValue) {
    return applyEditInput(state, state.inputValue.slice(0, -1))
  }
  if (state.renderModeRight !== 'text' || state.errorRightMessage) {
    return state
  }
  const offset = getRightOffset(state)
  if (offset <= 0) {
    return state
  }
  const before = state.contentRight.slice(0, offset - 1)
  const contentRight = before + state.contentRight.slice(offset)
  const linesBeforeCursor = before.split('\n')
  return setContentRight(state, contentRight, '', {
    cursorColumnIndex: (linesBeforeCursor.at(-1) || '').length,
    cursorRowIndex: linesBeforeCursor.length - 1,
  })
}
