import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getCursorPositionFromCoordinates } from '../GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'

export const handleClickRightSide = (state: DiffViewState, clientX: number, clientY: number, targetClassName = ''): DiffViewState => {
  // Clicks on the horizontal scroll bar must not move the cursor.
  if (typeof targetClassName === 'string' && targetClassName.startsWith(ClassNames.DiffEditorHorizontalScrollBar)) {
    return state
  }
  const cursorPosition = getCursorPositionFromCoordinates(state, clientX, clientY)
  const focusedState = {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: state.focusVersion + 1,
    inputSource: 0,
    inputValue: '',
  }
  return setCursorPosition(focusedState, cursorPosition.cursorColumnIndex, cursorPosition.cursorRowIndex)
}
