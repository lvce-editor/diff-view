import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getCursorPositionFromCoordinates } from '../GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { getSelectionLeft } from '../SelectionLeft/SelectionLeft.ts'
import { isPositionInSelection } from '../SelectionRight/SelectionRight.ts'

const PrimaryButton = 0

const toCoordinate = (value: number): number => {
  return Number.isFinite(value) ? value : 0
}

/**
Pointer down on the original side focuses it, so Ctrl+A and Ctrl+C act on the original file, and starts
a selection that HandleSelectionPointer extends while the pointer moves. A secondary button inside the
selection keeps it, so the context menu can copy it. Images and errors have no text to select.
*/
export const handleClickLeftSide = (state: DiffViewState, clientX = 0, clientY = 0, targetClassName = '', button = PrimaryButton): DiffViewState => {
  const { diffMode, errorLeftMessage, focusVersion, renderModeLeft } = state
  if (diffMode === 'inline' || renderModeLeft !== 'text' || errorLeftMessage) {
    return state
  }
  // Clicks on the horizontal scroll bar must not move the selection.
  if (typeof targetClassName === 'string' && targetClassName.startsWith(ClassNames.DiffEditorHorizontalScrollBar)) {
    return state
  }
  const position = getCursorPositionFromCoordinates(state, toCoordinate(clientX), toCoordinate(clientY), 'left')
  // Like VS Code, a click closes the read-only message, even when it keeps the cursor in place.
  const focusedState: DiffViewState = {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    focusVersion: focusVersion + 1,
    readOnlyMessage: undefined,
  }
  if (button !== PrimaryButton && isPositionInSelection(getSelectionLeft(state), position)) {
    return focusedState
  }
  return {
    ...focusedState,
    leftEditor: position,
    selectionAnchorLeft: undefined,
    selectionDragSide: button === PrimaryButton ? 'left' : '',
  }
}
