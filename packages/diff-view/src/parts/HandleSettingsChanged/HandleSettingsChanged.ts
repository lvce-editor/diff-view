import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditorTypography } from '../ApplyEditorTypography/ApplyEditorTypography.ts'
import { getEditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'

// Re-reads the editor typography settings for an open diff. Row height changes keep the top visible row in place.
export const handleSettingsChanged = async (state: DiffViewState): Promise<DiffViewState> => {
  const typography = await getEditorTypography()
  const typographyState = await applyEditorTypography(state, typography)
  const scrollState = getScrollState(
    typographyState.height,
    typographyState.itemHeight,
    typographyState.totalLineCount,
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
