import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { getGutterWidthVariable } from '../GetGutterWidthVariable/GetGutterWidthVariable.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import { recordEdit } from '../UndoHistory/UndoHistory.ts'

/**
Applies a text edit to the right side synchronously. The diff, scroll bar and
syntax highlighting are updated later by applyEditDecorations, which only
accepts results computed for this editVersion. Does not touch the undo history;
see setContentRight.
*/
export const applyContentRight = (
  state: DiffViewState,
  contentRight: string,
  inputValue: string,
  cursor: CursorPosition,
  secondaryCursors: readonly CursorPosition[] = [],
): DiffViewState => {
  const { editVersion, rightEditor, savedContentRight, totalLineCountLeft } = state
  const totalLineCountRight = getLineCount(contentRight)
  return {
    ...state,
    contentRight,
    editVersion: editVersion + 1,
    gutterWidthVariable: getGutterWidthVariable(Math.max(totalLineCountLeft, totalLineCountRight)),
    inputSource: InputSource.User,
    inputValue,
    // The notice describes the loaded files, so any edit hides it.
    lineEndingNotice: '',
    modified: contentRight !== savedContentRight,
    rightEditor: {
      ...rightEditor,
      cursorColumnIndex: cursor.cursorColumnIndex,
      cursorRowIndex: cursor.cursorRowIndex,
    },
    secondaryCursorsRight: secondaryCursors,
    // An edit replaces or moves the selected text, so the selection ends.
    selectionAnchorRight: undefined,
    totalLineCountRight,
  }
}

/**
Applies a text edit like applyContentRight and records it in the undo history.
*/
export const setContentRight = (
  state: DiffViewState,
  contentRight: string,
  inputValue: string,
  cursor: CursorPosition,
  secondaryCursors: readonly CursorPosition[] = [],
): DiffViewState => {
  const { contentRight: contentRightBefore, rightEditor, undoHistory } = state
  return {
    ...applyContentRight(state, contentRight, inputValue, cursor, secondaryCursors),
    undoHistory: recordEdit(undoHistory, contentRightBefore, contentRight, rightEditor, cursor),
  }
}
