import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

export const setCursorPosition = (state: DiffViewState, cursorColumnIndex: number, cursorRowIndex: number): DiffViewState => {
  return {
    ...state,
    rightEditor: {
      ...state.rightEditor,
      cursorColumnIndex,
      cursorRowIndex,
      selectionEnd: cursorColumnIndex,
      selectionStart: cursorColumnIndex,
    },
    // Placing the cursor keeps only one cursor.
    secondaryCursorsRight: [],
    undoHistory: endUndoStop(state.undoHistory),
  }
}
