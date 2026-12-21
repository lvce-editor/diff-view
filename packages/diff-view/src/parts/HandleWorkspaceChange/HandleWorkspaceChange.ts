import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { LoadedFileContent } from '../LoadedFileContent/LoadedFileContent.ts'
import { hasByteOrderMark, stripByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { getSaveLineEnding } from '../GetSaveLineEnding/GetSaveLineEnding.ts'
import { keepUnsavedEdits } from '../KeepUnsavedEdits/KeepUnsavedEdits.ts'
import { loadFileContent } from '../LoadFileContent/LoadFileContent.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'

// State contents are LF-normalized without a byte order mark, so loaded contents are compared after
// normalizing, plus their line endings and byte order marks; comparing raw CRLF contents would report
// every workspace change as a file change.
const hasSideChanged = (
  content: string,
  lineEnding: string,
  byteOrderMark: boolean,
  errorMessage: string,
  errorCodeFrame: string,
  errorStack: string,
  loaded: LoadedFileContent,
): boolean => {
  return (
    content !== normalizeLineEndings(stripByteOrderMark(loaded.content)) ||
    lineEnding !== getSaveLineEnding(loaded.content) ||
    byteOrderMark !== hasByteOrderMark(loaded.content) ||
    errorMessage !== loaded.errorMessage ||
    errorCodeFrame !== loaded.errorCodeFrame ||
    errorStack !== loaded.errorStack
  )
}

/**
Reloads both sides when their files changed. When the modified side has unsaved edits, only the original (left)
side reloads, so that a file change outside the editor never replaces text the user has not saved yet.
*/
export const handleWorkspaceChange = async (state: DiffViewState): Promise<DiffViewState> => {
  const {
    byteOrderMarkLeft,
    byteOrderMarkRight,
    contentLeft,
    contentRight,
    errorLeftCodeFrame,
    errorLeftMessage,
    errorLeftStack,
    errorRightCodeFrame,
    errorRightMessage,
    errorRightStack,
    lineEndingLeft,
    lineEndingRight,
    modified,
    uriLeft,
    uriRight,
  } = state
  const unsavedRight: LoadedFileContent = {
    content: contentRight,
    errorCodeFrame: errorRightCodeFrame,
    errorMessage: errorRightMessage,
    errorStack: errorRightStack,
  }
  const [left, right] = await Promise.all([loadFileContent(uriLeft), modified ? unsavedRight : loadFileContent(uriRight)])
  if (
    !hasSideChanged(contentLeft, lineEndingLeft, byteOrderMarkLeft, errorLeftMessage, errorLeftCodeFrame, errorLeftStack, left) &&
    (modified || !hasSideChanged(contentRight, lineEndingRight, byteOrderMarkRight, errorRightMessage, errorRightCodeFrame, errorRightStack, right))
  ) {
    return state
  }
  const reloadedState = await reloadContent(
    state,
    left.content,
    right.content,
    left.errorMessage,
    left.errorCodeFrame,
    left.errorStack,
    right.errorMessage,
    right.errorCodeFrame,
    right.errorStack,
  )
  return modified ? keepUnsavedEdits(reloadedState, state) : reloadedState
}
