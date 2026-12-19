import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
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
  // State contents are LF-normalized, so loaded contents are compared after normalizing, plus their
  // line endings; comparing raw CRLF contents would report every workspace change as a file change.
  return (
    state.contentLeft !== normalizeLineEndings(contentLeft) ||
    state.contentRight !== normalizeLineEndings(contentRight) ||
    state.lineEndingLeft !== getSaveLineEnding(contentLeft) ||
    state.lineEndingRight !== getSaveLineEnding(contentRight) ||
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
