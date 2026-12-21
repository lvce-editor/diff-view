import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

/**
Takes the unsaved modified side of `state` into `reloadedState`, which was reloaded with the unsaved content of
the modified side. A file change outside the editor must not replace text that the user has not saved yet.
*/
export const keepUnsavedEdits = (reloadedState: DiffViewState, state: DiffViewState): DiffViewState => {
  const { byteOrderMarkRight, contentRight, errorRightCodeFrame, errorRightMessage, errorRightStack, lineEndingRight, modified, savedContentRight } =
    state
  return {
    ...reloadedState,
    byteOrderMarkRight,
    contentRight,
    errorRightCodeFrame,
    errorRightMessage,
    errorRightStack,
    // The notice describes the loaded files, and an edit hides it.
    lineEndingNotice: '',
    lineEndingRight,
    modified,
    savedContentRight,
  }
}
