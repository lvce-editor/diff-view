import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'
import { getRightOffset } from '../GetRightOffset/GetRightOffset.ts'
import { editAtAllCursors, hasSecondaryCursors } from '../MultiCursor/MultiCursor.ts'
import { deleteSelectionRight, getSelectionRight } from '../SelectionRight/SelectionRight.ts'
import { setContentRight } from '../SetContentRight/SetContentRight.ts'

export const deleteLeft = (state: DiffViewState): DiffViewState => {
  if (getSelectionRight(state)) {
    return deleteSelectionRight(state)
  }
  if (state.inputValue) {
    return applyEditInput(state, state.inputValue.slice(0, -1))
  }
  if (state.renderModeRight !== 'text' || state.errorRightMessage) {
    return state
  }
  if (hasSecondaryCursors(state)) {
    const edit = editAtAllCursors(state, 1, 0, '')
    return edit.contentRight === state.contentRight ? state : setContentRight(state, edit.contentRight, '', edit.primary, edit.secondary)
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
