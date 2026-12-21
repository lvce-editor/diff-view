import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditorTypography } from '../ApplyEditorTypography/ApplyEditorTypography.ts'
import { getDiffEditorWordWrap } from '../GetDiffEditorWordWrap/GetDiffEditorWordWrap.ts'
import { getEditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { getRenderIndicators } from '../GetRenderIndicators/GetRenderIndicators.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Re-reads the editor typography and diff editor settings for an open diff. Row height changes keep the top visible row in place.
export const handleSettingsChanged = async (state: DiffViewState): Promise<DiffViewState> => {
  const [typography, renderIndicators, wordWrap] = await Promise.all([getEditorTypography(), getRenderIndicators(), getDiffEditorWordWrap()])
  const typographyState = { ...(await applyEditorTypography(state, typography)), renderIndicators, wordWrap }
  const scrollState = getScrollState(
    typographyState.height,
    typographyState.itemHeight,
    getScrollLineCount(typographyState),
    typographyState.minimumSliderSize,
    typographyState.minLineY * typographyState.itemHeight,
  )
  const nextState = { ...typographyState, ...scrollState }
  return {
    ...nextState,
    ...getVisibleLinesState({
      contentLeft: nextState.contentLeft,
      contentRight: nextState.contentRight,
      hideUnchangedRegions: nextState.hideUnchangedRegions,
      inlineChanges: nextState.inlineChanges,
      maxLineY: nextState.maxLineY,
      minLineY: nextState.minLineY,
      tokenizedLinesLeft: nextState.tokenizedLinesLeft,
      tokenizedLinesRight: nextState.tokenizedLinesRight,
      totalLineCountLeft: nextState.totalLineCountLeft,
      totalLineCountRight: nextState.totalLineCountRight,
    }),
  }
}
