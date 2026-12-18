import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'

// Exchanges the left and right sides. The uris travel with their contents, so every pane still
// shows the file it names and file-level actions (open file, stage) keep targeting the right file.
// reloadContent then recomputes the changes, rows, highlighting and images for the new sides.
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
    originalContentRight,
    originalContentLeft,
    originalErrorRightMessage,
    originalErrorRightCodeFrame,
    originalErrorRightStack,
    originalErrorLeftMessage,
    originalErrorLeftCodeFrame,
    originalErrorLeftStack,
  )
}
