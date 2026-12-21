import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

// Selects the columns from selectionStart to selectionEnd on the right editor's cursor row.
// The selection reuses the shared selection anchor, so rendering and Shift-movement behave as they do for keyboard selection.
// The cursor is placed at selectionEnd, and an empty range clears the selection.
export const setSelection = (state: DiffViewState, selectionStart: number, selectionEnd: number): DiffViewState => {
  const { rightEditor, undoHistory } = state
  return {
    ...state,
    rightEditor: {
      ...rightEditor,
      cursorColumnIndex: selectionEnd,
    },
    secondaryCursorsRight: [],
    selectionAnchorRight:
      selectionStart === selectionEnd
        ? undefined
        : {
            cursorColumnIndex: selectionStart,
            cursorRowIndex: rightEditor.cursorRowIndex,
          },
    undoHistory: endUndoStop(undoHistory),
  }
}
