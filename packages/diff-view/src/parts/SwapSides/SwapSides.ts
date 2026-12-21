import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { restoreByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { restoreLineEndings } from '../RestoreLineEndings/RestoreLineEndings.ts'

// Exchanges the left and right sides. The uris travel with their contents, so every pane still
// shows the file it names and file-level actions (open file, stage) keep targeting the right file.
// reloadContent then recomputes the changes, rows, highlighting and images for the new sides.
// Contents are stored with LF line breaks and without a byte order mark, so each side's recorded line
// ending and byte order mark are restored first; otherwise the swap would drop the notice and save the
// modified side with LF and without its byte order mark.
export const swapSides = (state: DiffViewState): Promise<DiffViewState> => {
  const {
    byteOrderMarkLeft,
    byteOrderMarkRight,
    contentLeft: originalContentLeft,
    contentRight: originalContentRight,
    errorLeftCodeFrame: originalErrorLeftCodeFrame,
    errorLeftMessage: originalErrorLeftMessage,
    errorLeftStack: originalErrorLeftStack,
    errorRightCodeFrame: originalErrorRightCodeFrame,
    errorRightMessage: originalErrorRightMessage,
    errorRightStack: originalErrorRightStack,
    leftEditor,
    lineEndingLeft,
    lineEndingRight,
    rightEditor,
    uriLeft,
    uriRight,
  } = state
  return reloadContent(
    {
      ...state,
      leftEditor: rightEditor,
      rightEditor: leftEditor,
      selectionAnchorLeft: undefined,
      selectionAnchorRight: undefined,
      uriLeft: uriRight,
      uriRight: uriLeft,
    },
    restoreByteOrderMark(restoreLineEndings(originalContentRight, lineEndingRight), byteOrderMarkRight),
    restoreByteOrderMark(restoreLineEndings(originalContentLeft, lineEndingLeft), byteOrderMarkLeft),
    originalErrorRightMessage,
    originalErrorRightCodeFrame,
    originalErrorRightStack,
    originalErrorLeftMessage,
    originalErrorLeftCodeFrame,
    originalErrorLeftStack,
  )
}
