import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getResponsiveDiffMode } from '../GetInitialDiffMode/GetInitialDiffMode.ts'
import { getNextPaneSizes } from '../GetNextPaneSizes/GetNextPaneSizes.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { setDiffMode } from '../SetDiffMode/SetDiffMode.ts'

interface Dimensions {
  height: number
  width: number
}

export const handleResize = (state: DiffViewState, { height, width }: Readonly<Dimensions>): DiffViewState => {
  // const {} = state
  if (state.width === width && state.height === height) {
    return state
  }

  const { leftWidth, rightWidth } = getNextPaneSizes(state, state.layout, width, height)
  const scrollState = getScrollState(
    height,
    state.itemHeight,
    getScrollLineCount({ ...state, height, leftWidth, rightWidth, width }),
    state.minimumSliderSize,
    state.deltaY,
  )

  const nextState = {
    ...state,
    height,
    leftWidth,
    rightWidth,
    width,
    ...scrollState,
  }

  // Unless the user chose a mode, follow the width: inline below the breakpoint, side by side at or above it.
  const responsiveDiffMode = state.diffModeExplicit ? nextState.diffMode : getResponsiveDiffMode(nextState.uri, width, nextState.diffMode)
  if (responsiveDiffMode !== nextState.diffMode) {
    return setDiffMode(nextState, responsiveDiffMode)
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
