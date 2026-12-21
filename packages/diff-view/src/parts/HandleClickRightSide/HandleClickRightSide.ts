import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getCursorPositionFromCoordinates } from '../GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { toggleCursorAt } from '../MultiCursor/MultiCursor.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'

export const handleClickRightSide = (state: DiffViewState, clientX: number, clientY: number, targetClassName = '', altKey = false): DiffViewState => {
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
  // Alt+Click adds a cursor, like VS Code with its default multiCursorModifier.
  if (altKey) {
    return toggleCursorAt(focusedState, cursorPosition)
  }
  return setCursorPosition(focusedState, cursorPosition.cursorColumnIndex, cursorPosition.cursorRowIndex)
}
