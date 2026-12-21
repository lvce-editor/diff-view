import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getWordRangeAt } from '../GetWordRangeAt/GetWordRangeAt.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

/**
Double-clicking a word selects it on the modified side. The two presses of the double-click have already placed
the cursor, so by default the word under the cursor is selected. A position without a word keeps the state.
*/
export const selectWordRight = (state: DiffViewState, row?: number, column?: number): DiffViewState => {
  const { contentRight, focusVersion, rightEditor, undoHistory } = state
  const rowIndex = row ?? rightEditor.cursorRowIndex
  const columnIndex = column ?? rightEditor.cursorColumnIndex
  const range = getWordRangeAt(getLines(contentRight)[rowIndex] ?? '', columnIndex)
  if (!range) {
    return state
  }
  return {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: focusVersion + 1,
    rightEditor: { ...rightEditor, cursorColumnIndex: range.end, cursorRowIndex: rowIndex },
    secondaryCursorsRight: [],
    selectionAnchorRight: { cursorColumnIndex: range.start, cursorRowIndex: rowIndex },
    undoHistory: endUndoStop(undoHistory),
  }
}

// The original side is read-only text, so only side-by-side mode has a word to select there.
export const selectWordLeft = (state: DiffViewState, row?: number, column?: number): DiffViewState => {
  const { contentLeft, diffMode, errorLeftMessage, focusVersion, leftEditor, renderModeLeft } = state
  if (diffMode === 'inline' || renderModeLeft !== 'text' || errorLeftMessage) {
    return state
  }
  const rowIndex = row ?? leftEditor.cursorRowIndex
  const columnIndex = column ?? leftEditor.cursorColumnIndex
  const range = getWordRangeAt(getLines(contentLeft)[rowIndex] ?? '', columnIndex)
  if (!range) {
    return state
  }
  return {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    focusVersion: focusVersion + 1,
    leftEditor: { ...leftEditor, cursorColumnIndex: range.end, cursorRowIndex: rowIndex },
    selectionAnchorLeft: { cursorColumnIndex: range.start, cursorRowIndex: rowIndex },
  }
}
