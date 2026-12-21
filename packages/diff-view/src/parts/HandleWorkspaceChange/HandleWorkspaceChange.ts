import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { hasByteOrderMark, stripByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { getSaveLineEnding } from '../GetSaveLineEnding/GetSaveLineEnding.ts'
import { keepUnsavedEdits } from '../KeepUnsavedEdits/KeepUnsavedEdits.ts'
import { loadFileContent } from '../LoadFileContent/LoadFileContent.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'

const hasFileChanged = (
  state: DiffViewState,
  contentLeft: string,
  contentRight: string,
  errorLeftMessage: string,
  errorLeftCodeFrame: string,
  errorLeftStack: string,
  errorRightMessage: string,
  errorRightCodeFrame: string,
  errorRightStack: string,
): boolean => {
  // State contents are LF-normalized without a byte order mark, so loaded contents are compared after
  // normalizing, plus their line endings and byte order marks; comparing raw CRLF contents would report
  // every workspace change as a file change.
  return (
    state.contentLeft !== normalizeLineEndings(stripByteOrderMark(contentLeft)) ||
    state.contentRight !== normalizeLineEndings(stripByteOrderMark(contentRight)) ||
    state.lineEndingLeft !== getSaveLineEnding(contentLeft) ||
    state.lineEndingRight !== getSaveLineEnding(contentRight) ||
    state.byteOrderMarkLeft !== hasByteOrderMark(contentLeft) ||
    state.byteOrderMarkRight !== hasByteOrderMark(contentRight) ||
    state.errorLeftMessage !== errorLeftMessage ||
    state.errorLeftCodeFrame !== errorLeftCodeFrame ||
    state.errorLeftStack !== errorLeftStack ||
    state.errorRightMessage !== errorRightMessage ||
    state.errorRightCodeFrame !== errorRightCodeFrame ||
    state.errorRightStack !== errorRightStack
  )
}

const hasLeftFileChanged = (
  state: DiffViewState,
  contentLeft: string,
  errorLeftMessage: string,
  errorLeftCodeFrame: string,
  errorLeftStack: string,
): boolean => {
  return (
    state.contentLeft !== normalizeLineEndings(stripByteOrderMark(contentLeft)) ||
    state.lineEndingLeft !== getSaveLineEnding(contentLeft) ||
    state.byteOrderMarkLeft !== hasByteOrderMark(contentLeft) ||
    state.errorLeftMessage !== errorLeftMessage ||
    state.errorLeftCodeFrame !== errorLeftCodeFrame ||
    state.errorLeftStack !== errorLeftStack
  )
}

/**
Reloads only the original (left) side and keeps the unsaved edits of the modified side, so that a
file change outside the editor never replaces text the user has not saved yet.
*/
const reloadLeftSide = async (state: DiffViewState): Promise<DiffViewState> => {
  const {
    content: contentLeft,
    errorCodeFrame: errorLeftCodeFrame,
    errorMessage: errorLeftMessage,
    errorStack: errorLeftStack,
  } = await loadFileContent(state.uriLeft)
  if (!hasLeftFileChanged(state, contentLeft, errorLeftMessage, errorLeftCodeFrame, errorLeftStack)) {
    return state
  }
  const { contentRight, errorRightCodeFrame, errorRightMessage, errorRightStack } = state
  const reloadedState = await reloadContent(
    state,
    contentLeft,
    contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    errorRightMessage,
    errorRightCodeFrame,
    errorRightStack,
  )
  return keepUnsavedEdits(reloadedState, state)
}

export const handleWorkspaceChange = async (state: DiffViewState): Promise<DiffViewState> => {
  if (state.modified) {
    return reloadLeftSide(state)
  }
  const { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack } =
    await loadFileContents(state.uriLeft, state.uriRight)

  if (
    !hasFileChanged(
      state,
      contentLeft,
      contentRight,
      errorLeftMessage,
      errorLeftCodeFrame,
      errorLeftStack,
      errorRightMessage,
      errorRightCodeFrame,
      errorRightStack,
    )
  ) {
    return state
  }

  return reloadContent(
    state,
    contentLeft,
    contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    errorRightMessage,
    errorRightCodeFrame,
    errorRightStack,
  )
}
