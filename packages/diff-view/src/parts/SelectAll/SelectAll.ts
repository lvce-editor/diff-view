import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getFocusedSide } from '../GetSelectedText/GetSelectedText.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

const documentStart: CursorPosition = {
  cursorColumnIndex: 0,
  cursorRowIndex: 0,
}

const getDocumentEnd = (content: string): CursorPosition => {
  const lines = getLines(content)
  const lastRowIndex = lines.length - 1
  return {
    cursorColumnIndex: lines[lastRowIndex].length,
    cursorRowIndex: lastRowIndex,
  }
}

// Ctrl+A: selects the whole file of the focused side, with the cursor at its end like VS Code.
export const selectAll = (state: DiffViewState): DiffViewState => {
  const { contentLeft, contentRight, undoHistory } = state
  if (getFocusedSide(state) === 'left') {
    return {
      ...state,
      leftEditor: getDocumentEnd(contentLeft),
      selectionAnchorLeft: documentStart,
    }
  }
  return {
    ...state,
    rightEditor: getDocumentEnd(contentRight),
    secondaryCursorsRight: [],
    selectionAnchorRight: documentStart,
    undoHistory: endUndoStop(undoHistory),
  }
}
