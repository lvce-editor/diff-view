import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditorTypography } from '../ApplyEditorTypography/ApplyEditorTypography.ts'
import { getDiffEditorWordWrap } from '../GetDiffEditorWordWrap/GetDiffEditorWordWrap.ts'
import { getDiffLimits } from '../GetDiffLimits/GetDiffLimits.ts'
import { getEditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { getHideUnchangedRegions } from '../GetHideUnchangedRegions/GetHideUnchangedRegions.ts'
import { getInitialDiffMode } from '../GetInitialDiffMode/GetInitialDiffMode.ts'
import { getInlineDiffUris } from '../GetInlineDiffUris/GetInlineDiffUris.ts'
import { getMinLineY } from '../GetMinLineY/GetMinLineY.ts'
import { getRenderIndicators } from '../GetRenderIndicators/GetRenderIndicators.ts'
import { getSavedDeltaX } from '../GetSavedDeltaX/GetSavedDeltaX.ts'
import { hasSavedScrollPosition } from '../HasSavedScrollPosition/HasSavedScrollPosition.ts'
import { keepUnsavedEdits } from '../KeepUnsavedEdits/KeepUnsavedEdits.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { getRenderSideBySide } from '../RenderSideBySide/RenderSideBySide.ts'
import { restoreScrollPosition } from '../RestoreScrollPosition/RestoreScrollPosition.ts'
import { revealFirstChange } from '../RevealFirstChange/RevealFirstChange.ts'
import * as ScrollPositionCache from '../ScrollPositionCache/ScrollPositionCache.ts'

export const loadContent = async (state: DiffViewState, savedState: unknown): Promise<DiffViewState> => {
  const {
    contentRight: unsavedContentRight,
    diffMode,
    diffModeExplicit,
    errorRightCodeFrame: unsavedErrorRightCodeFrame,
    errorRightMessage: unsavedErrorRightMessage,
    errorRightStack: unsavedErrorRightStack,
    modified,
    uri,
    width,
  } = state
  const [uriLeft, uriRight] = getInlineDiffUris(uri)
  const [
    { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack },
    hideUnchangedRegions,
    typography,
    { maxComputationTime, maxFileSize },
    renderIndicators,
    renderSideBySide,
    wordWrap,
  ] = await Promise.all([
    loadFileContents(uriLeft, uriRight),
    getHideUnchangedRegions(),
    getEditorTypography(),
    getDiffLimits(),
    getRenderIndicators(),
    getRenderSideBySide(),
    getDiffEditorWordWrap(),
  ])
  const typographyState = await applyEditorTypography(state, typography)
  const minLineY = getMinLineY(savedState, typographyState.itemHeight)
  // diffEditor.renderSideBySide: false always opens inline, and resizing keeps it inline like an explicit choice.
  // Otherwise a diff:// view opens side by side unless the editor is too narrow.
  const initialDiffMode = renderSideBySide ? getInitialDiffMode(uri, width, diffMode) : 'inline'
  const reloadedState = await reloadContent(
    {
      ...typographyState,
      ...getSavedDeltaX(savedState),
      diffMode: initialDiffMode,
      diffModeExplicit: diffModeExplicit || !renderSideBySide,
      hideUnchangedRegions,
      maxComputationTime,
      maxFileSize,
      minLineY,
      renderIndicators,
      uriLeft,
      uriRight,
      wordWrap,
    },
    contentLeft,
    modified ? unsavedContentRight : contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    modified ? unsavedErrorRightMessage : errorRightMessage,
    modified ? unsavedErrorRightCodeFrame : errorRightCodeFrame,
    modified ? unsavedErrorRightStack : errorRightStack,
  )
  // The editor reloads an open diff view after its files changed on disk (see create2). Unsaved edits stay.
  const keptState = modified ? keepUnsavedEdits(reloadedState, state) : reloadedState
  // A restored session, and a reloaded view, keep their saved scroll position.
  if (hasSavedScrollPosition(savedState)) {
    return keptState
  }
  // A diff that is opened again with unchanged content returns to where it was scrolled. Otherwise it scrolls to the first change.
  const rememberedPosition = ScrollPositionCache.get(uri, keptState.contentLeft, keptState.contentRight)
  return rememberedPosition ? restoreScrollPosition(keptState, rememberedPosition) : revealFirstChange(keptState)
}
