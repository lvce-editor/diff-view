import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import { setContentRight } from '../SetContentRight/SetContentRight.ts'

/**
Replaces the text typed since the cursor was placed (state.inputValue) with
the new input value and moves the cursor behind it.
*/
export const applyEditInput = (state: DiffViewState, inputValue: string): DiffViewState => {
  if (
    inputValue === state.inputValue ||
    state.renderModeRight !== 'text' ||
    state.errorRightMessage ||
    getLineCount(inputValue) > state.maxInputLines
  ) {
    return state
  }
  const { cursorColumnIndex, cursorRowIndex } = state.rightEditor
  const precedingLines = state.contentRight.split('\n').slice(0, cursorRowIndex).join('\n')
  const fullIndex = precedingLines.length + (cursorRowIndex === 0 ? 0 : 1) + cursorColumnIndex
  const inputStart = Math.max(fullIndex - state.inputValue.length, 0)
  const before = state.contentRight.slice(0, inputStart)
  const after = state.contentRight.slice(fullIndex)
  const contentRight = `${before}${inputValue}${after}`
  const linesBeforeCursor = `${before}${inputValue}`.split('\n')
  return setContentRight(state, contentRight, inputValue, {
    cursorColumnIndex: (linesBeforeCursor.at(-1) || '').length,
    cursorRowIndex: linesBeforeCursor.length - 1,
  })
}
