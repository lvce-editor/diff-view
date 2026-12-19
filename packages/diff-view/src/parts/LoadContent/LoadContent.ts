import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditorTypography } from '../ApplyEditorTypography/ApplyEditorTypography.ts'
import { getDiffLimits } from '../GetDiffLimits/GetDiffLimits.ts'
import { getEditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { getHideUnchangedRegions } from '../GetHideUnchangedRegions/GetHideUnchangedRegions.ts'
import { getInitialDiffMode } from '../GetInitialDiffMode/GetInitialDiffMode.ts'
import { getInlineDiffUris } from '../GetInlineDiffUris/GetInlineDiffUris.ts'
import { getMinLineY } from '../GetMinLineY/GetMinLineY.ts'
import { getSavedDeltaX } from '../GetSavedDeltaX/GetSavedDeltaX.ts'
import { hasSavedScrollPosition } from '../HasSavedScrollPosition/HasSavedScrollPosition.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { revealFirstChange } from '../RevealFirstChange/RevealFirstChange.ts'

export const loadContent = async (state: DiffViewState, savedState: unknown): Promise<DiffViewState> => {
  const { diffMode, uri, width } = state
  const [uriLeft, uriRight] = getInlineDiffUris(uri)
  const [
    { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack },
    hideUnchangedRegions,
    typography,
    { maxComputationTime, maxFileSize },
  ] = await Promise.all([loadFileContents(uriLeft, uriRight), getHideUnchangedRegions(), getEditorTypography(), getDiffLimits()])
  const typographyState = await applyEditorTypography(state, typography)
  const minLineY = getMinLineY(savedState, typographyState.itemHeight)
  const initialDiffMode = getInitialDiffMode(uri, width, diffMode)
  const loadedState = await reloadContent(
    {
      ...typographyState,
      ...getSavedDeltaX(savedState),
      diffMode: initialDiffMode,
      hideUnchangedRegions,
      maxComputationTime,
      maxFileSize,
      minLineY,
      uriLeft,
      uriRight,
    },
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
  return hasSavedScrollPosition(savedState) ? loadedState : revealFirstChange(loadedState)
}
