import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

export const setCursorPosition = (state: DiffViewState, cursorColumnIndex: number, cursorRowIndex: number): DiffViewState => {
  return {
    ...state,
    rightEditor: {
      ...state.rightEditor,
      cursorColumnIndex,
      cursorRowIndex,
    },
    // Placing the cursor keeps only one cursor.
    secondaryCursorsRight: [],
    selectionAnchorRight: undefined,
    undoHistory: endUndoStop(state.undoHistory),
  }
}
