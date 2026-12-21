import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getTotalLineCount } from '../GetTotalLineCount/GetTotalLineCount.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

export const setHideUnchangedRegions = (state: DiffViewState, hideUnchangedRegions: boolean): DiffViewState => {
  const {
    contentLeft,
    contentRight,
    deltaY,
    diffMode,
    errorLeftCodeFrame,
    errorLeftMessage,
    errorLeftStack,
    errorRightCodeFrame,
    errorRightMessage,
    errorRightStack,
    height,
    hideUnchangedRegions: oldHideUnchangedRegions,
    inlineChanges,
    itemHeight,
    minimumSliderSize,
    renderModeLeft,
    renderModeRight,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCountLeft,
    totalLineCountRight,
  } = state
  if (oldHideUnchangedRegions === hideUnchangedRegions) {
    return state
  }
  // A stopped diff only shows its notice, so there are no rows to recompute.
  const { diffNotice } = state
  if (diffNotice) {
    return { ...state, hideUnchangedRegions }
  }
  const totalLineCount = getTotalLineCount(
    diffMode,
    contentLeft,
    contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    errorRightMessage,
    errorRightCodeFrame,
    errorRightStack,
    renderModeLeft,
    renderModeRight,
    inlineChanges,
    hideUnchangedRegions,
  )
  const scrollState = getScrollState(
    height,
    itemHeight,
    getScrollLineCount({ ...state, hideUnchangedRegions }, totalLineCount),
    minimumSliderSize,
    deltaY,
  )
  const scrollBarBackgroundImage = getScrollBarBackgroundImage(inlineChanges, totalLineCount, hideUnchangedRegions)
  const visibleLinesState = getVisibleLinesState({
    contentLeft,
    contentRight,
    hideUnchangedRegions,
    inlineChanges,
    maxLineY: scrollState.maxLineY,
    minLineY: scrollState.minLineY,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCountLeft,
    totalLineCountRight,
  })
  return {
    ...state,
    hideUnchangedRegions,
    scrollBarBackgroundImage,
    totalLineCount,
    ...scrollState,
    ...visibleLinesState,
  }
}
