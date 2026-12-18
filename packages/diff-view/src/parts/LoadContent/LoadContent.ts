import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getHideUnchangedRegions } from '../GetHideUnchangedRegions/GetHideUnchangedRegions.ts'
import { getInitialDiffMode } from '../GetInitialDiffMode/GetInitialDiffMode.ts'
import { getInlineDiffUris } from '../GetInlineDiffUris/GetInlineDiffUris.ts'
import { getMinLineY } from '../GetMinLineY/GetMinLineY.ts'
import { hasSavedScrollPosition } from '../HasSavedScrollPosition/HasSavedScrollPosition.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { revealFirstChange } from '../RevealFirstChange/RevealFirstChange.ts'

export const loadContent = async (state: DiffViewState, savedState: unknown): Promise<DiffViewState> => {
  const { diffMode, itemHeight, uri, width } = state
  const [uriLeft, uriRight] = getInlineDiffUris(uri)
  const [
    { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack },
    hideUnchangedRegions,
  ] = await Promise.all([loadFileContents(uriLeft, uriRight), getHideUnchangedRegions()])
  const minLineY = getMinLineY(savedState, itemHeight)
  const initialDiffMode = getInitialDiffMode(uri, width, diffMode)
  const loadedState = await reloadContent(
    { ...state, diffMode: initialDiffMode, hideUnchangedRegions, minLineY, uriLeft, uriRight },
    contentLeft,
    contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    errorRightMessage,
    errorRightCodeFrame,
    errorRightStack,
  )
  // A restored session keeps its saved scroll position. Only a fresh open scrolls to the first change.
  // DIAGNOSTIC (experiment 2): reveal disabled. Revert in a separate commit.
  void hasSavedScrollPosition
  void revealFirstChange
  return loadedState
}
