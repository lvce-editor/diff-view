import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditorTypography } from '../ApplyEditorTypography/ApplyEditorTypography.ts'
import { getEditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { getHideUnchangedRegions } from '../GetHideUnchangedRegions/GetHideUnchangedRegions.ts'
import { getInitialDiffMode } from '../GetInitialDiffMode/GetInitialDiffMode.ts'
import { getInlineDiffUris } from '../GetInlineDiffUris/GetInlineDiffUris.ts'
import { getMinLineY } from '../GetMinLineY/GetMinLineY.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'

export const loadContent = async (state: DiffViewState, savedState: unknown): Promise<DiffViewState> => {
  const { diffMode, uri, width } = state
  const [uriLeft, uriRight] = getInlineDiffUris(uri)
  const [
    { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack },
    hideUnchangedRegions,
    typography,
  ] = await Promise.all([loadFileContents(uriLeft, uriRight), getHideUnchangedRegions(), getEditorTypography()])
  const minLineY = getMinLineY(savedState)
  const initialDiffMode = getInitialDiffMode(uri, width, diffMode)
  const typographyState = await applyEditorTypography(state, typography)
  return reloadContent(
    { ...typographyState, diffMode: initialDiffMode, hideUnchangedRegions, minLineY, uriLeft, uriRight },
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
