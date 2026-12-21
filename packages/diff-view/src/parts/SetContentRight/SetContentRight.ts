import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { getGutterWidthVariable } from '../GetGutterWidthVariable/GetGutterWidthVariable.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import * as InputSource from '../InputSource/InputSource.ts'

/**
Applies a text edit to the right side synchronously. The diff, scroll bar and
syntax highlighting are updated later by applyEditDecorations, which only
accepts results computed for this editVersion.
*/
export const setContentRight = (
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
    totalLineCountRight,
  }
}
