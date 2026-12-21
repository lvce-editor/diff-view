import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getCursorPositionFromCoordinates } from '../GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { toggleCursorAt } from '../MultiCursor/MultiCursor.ts'
import { getSelectionRight, isPositionInSelection } from '../SelectionRight/SelectionRight.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'

const PrimaryButton = 0

export const handleClickRightSide = (
  state: DiffViewState,
  clientX: number,
  clientY: number,
  targetClassName = '',
  altKey = false,
  button = PrimaryButton,
): DiffViewState => {
  // Clicks on the horizontal scroll bar must not move the cursor.
  if (typeof targetClassName === 'string' && targetClassName.startsWith(ClassNames.DiffEditorHorizontalScrollBar)) {
    return state
  }
  const cursorPosition = getCursorPositionFromCoordinates(state, clientX, clientY)
  const focusedState: DiffViewState = {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: state.focusVersion + 1,
    inputSource: 0,
    inputValue: '',
  }
  // A secondary button inside the selection keeps it, so the context menu can copy or cut it.
  if (button !== PrimaryButton && isPositionInSelection(getSelectionRight(state), cursorPosition)) {
    return focusedState
  }
  // Alt+Click adds a cursor, like VS Code with its default multiCursorModifier.
  if (altKey) {
    return toggleCursorAt(focusedState, cursorPosition)
  }
  const placedState = setCursorPosition(focusedState, cursorPosition.cursorColumnIndex, cursorPosition.cursorRowIndex)
  // Dragging with the primary button then selects from here; see HandleSelectionPointer.
  return button === PrimaryButton ? { ...placedState, selectionDragSide: 'right' } : placedState
}
