import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { getCursorPositionFromCoordinates } from '../GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'

const toCoordinate = (value: number): number => {
  return Number.isFinite(value) ? value : 0
}

const toPosition = ({ cursorColumnIndex, cursorRowIndex }: CursorPosition): CursorPosition => {
  return { cursorColumnIndex, cursorRowIndex }
}

const isSamePosition = (a: CursorPosition, b: CursorPosition): boolean => {
  return a.cursorColumnIndex === b.cursorColumnIndex && a.cursorRowIndex === b.cursorRowIndex
}

// Moving back to where the drag started selects nothing, so the anchor is dropped until the pointer leaves it again.
const getAnchor = (anchor: CursorPosition, position: CursorPosition): CursorPosition | undefined => {
  return isSamePosition(anchor, position) ? undefined : anchor
}

/**
Extends the selection that a pointer down on either side started, from where the pointer went down to
where it is now. The text is selected in the diff state rather than the DOM, so copying can take it
from the file content.
*/
export const handleSelectionPointerMove = (state: DiffViewState, clientX: number, clientY: number): DiffViewState => {
  const { leftEditor, rightEditor, selectionAnchorLeft, selectionAnchorRight, selectionDragSide } = state
  if (selectionDragSide === '') {
    return state
  }
  const position = getCursorPositionFromCoordinates(state, toCoordinate(clientX), toCoordinate(clientY), selectionDragSide)
  if (selectionDragSide === 'left') {
    return {
      ...state,
      leftEditor: position,
      selectionAnchorLeft: getAnchor(selectionAnchorLeft ?? toPosition(leftEditor), position),
    }
  }
  return {
    ...state,
    rightEditor: {
      ...rightEditor,
      ...position,
    },
    secondaryCursorsRight: [],
    selectionAnchorRight: getAnchor(selectionAnchorRight ?? toPosition(rightEditor), position),
  }
}

export const handleSelectionPointerUp = (state: DiffViewState): DiffViewState => {
  const { selectionDragSide } = state
  if (selectionDragSide === '') {
    return state
  }
  return {
    ...state,
    selectionDragSide: '',
  }
}
