import type { DiffMode, DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getTotalLineCount } from '../GetTotalLineCount/GetTotalLineCount.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Inline mode has no original pane, so its focus moves to the modified text.
const getFocusState = (state: DiffViewState, diffMode: DiffMode): Pick<DiffViewState, 'focus' | 'focusVersion'> => {
  const { focus, focusVersion } = state
  if (diffMode === 'inline' && focus === DiffEditorWhenExpression.FocusDiffEditorOriginal) {
    return { focus: DiffEditorWhenExpression.FocusDiffEditorText, focusVersion: focusVersion + 1 }
  }
  return { focus, focusVersion }
}

export const setDiffMode = (state: DiffViewState, diffMode: DiffMode): DiffViewState => {
  if (state.diffMode === diffMode) {
    return state
  }
  // A stopped diff only shows its notice, so there are no rows to recompute.
  const { diffNotice } = state
  if (diffNotice) {
    return { ...state, diffMode, ...getFocusState(state, diffMode) }
  }

  const totalLineCount = getTotalLineCount(
    diffMode,
    state.contentLeft,
    state.contentRight,
    state.errorLeftMessage,
    state.errorLeftCodeFrame,
    state.errorLeftStack,
    state.errorRightMessage,
    state.errorRightCodeFrame,
    state.errorRightStack,
    state.renderModeLeft,
    state.renderModeRight,
    state.inlineChanges,
    state.hideUnchangedRegions,
  )
  const scrollState = getScrollState(
    state.height,
    state.itemHeight,
    getScrollLineCount({ ...state, diffMode }, totalLineCount),
    state.minimumSliderSize,
    state.deltaY,
  )
  const scrollBarBackgroundImage = getScrollBarBackgroundImage(state.inlineChanges, totalLineCount, state.hideUnchangedRegions)
  const nextState = {
    ...state,
    ...getFocusState(state, diffMode),
    diffMode,
    scrollBarBackgroundImage,
    totalLineCount,
    ...scrollState,
  }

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
