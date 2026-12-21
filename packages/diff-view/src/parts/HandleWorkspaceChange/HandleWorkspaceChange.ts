import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { hasByteOrderMark, stripByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { getSaveLineEnding } from '../GetSaveLineEnding/GetSaveLineEnding.ts'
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

export const handleWorkspaceChange = async (state: DiffViewState): Promise<DiffViewState> => {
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
