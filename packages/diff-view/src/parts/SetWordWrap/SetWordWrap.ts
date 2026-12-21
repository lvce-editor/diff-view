import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

// Turns word wrap on or off for an open diff. The top visible row stays in place.
export const setWordWrap = (state: DiffViewState, wordWrap: boolean): DiffViewState => {
  const { maxLineY: oldMaxLineY, minLineY: oldMinLineY, wordWrap: oldWordWrap } = state
  if (oldWordWrap === wordWrap) {
    return state
  }
  const wrappedState = { ...state, wordWrap }
  const { height, itemHeight, minimumSliderSize, minLineY } = wrappedState
  const scrollState = getScrollState(height, itemHeight, getScrollLineCount(wrappedState), minimumSliderSize, minLineY * itemHeight)
  const nextState = { ...wrappedState, ...scrollState }
  if (nextState.minLineY === oldMinLineY && nextState.maxLineY === oldMaxLineY) {
    return nextState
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
