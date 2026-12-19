import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { restoreLineEndings } from '../RestoreLineEndings/RestoreLineEndings.ts'

// Exchanges the left and right sides. The uris travel with their contents, so every pane still
// shows the file it names and file-level actions (open file, stage) keep targeting the right file.
// reloadContent then recomputes the changes, rows, highlighting and images for the new sides.
// Contents are stored with LF line breaks, so each side's recorded line ending is restored first;
// otherwise the swap would drop the line-ending notice and save the modified side with LF.
export const swapSides = (state: DiffViewState): Promise<DiffViewState> => {
  const {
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
      uriLeft: uriRight,
      uriRight: uriLeft,
    },
    restoreLineEndings(originalContentRight, lineEndingRight),
    restoreLineEndings(originalContentLeft, lineEndingLeft),
    originalErrorRightMessage,
    originalErrorRightCodeFrame,
    originalErrorRightStack,
    originalErrorLeftMessage,
    originalErrorLeftCodeFrame,
    originalErrorLeftStack,
  )
}
