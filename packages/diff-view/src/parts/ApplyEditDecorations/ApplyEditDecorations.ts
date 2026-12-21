import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { EditDecorations } from '../GetEditDecorations/GetEditDecorations.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'

const isSameEdit = (latest: DiffViewState, edited: DiffViewState): boolean => {
  return (
    latest.editVersion === edited.editVersion &&
    latest.contentLeft === edited.contentLeft &&
    latest.contentRight === edited.contentRight &&
    latest.diffMode === edited.diffMode &&
    latest.hideUnchangedRegions === edited.hideUnchangedRegions
  )
}

/**
Merges diff and syntax highlighting results into a state and updates the scroll bar and visible lines.
*/
export const mergeEditDecorations = (latest: DiffViewState, decorations: EditDecorations): DiffViewState => {
  const { inlineChanges, totalLineCount } = decorations
  const scrollBarBackgroundImage =
    inlineChanges === latest.inlineChanges && totalLineCount === latest.totalLineCount
      ? latest.scrollBarBackgroundImage
      : getScrollBarBackgroundImage(inlineChanges, totalLineCount, latest.hideUnchangedRegions)
  const decoratedState: DiffViewState = {
    ...latest,
    inlineChanges,
    languageIdLeft: decorations.languageIdLeft || latest.languageIdLeft,
    languageIdRight: decorations.languageIdRight || latest.languageIdRight,
    scrollBarBackgroundImage,
    tokenizedLinesLeft: decorations.tokenizedLinesLeft,
    tokenizedLinesRight: decorations.tokenizedLinesRight,
    totalLineCount,
  }
  const nextState: DiffViewState = {
    ...decoratedState,
    ...getScrollState(latest.height, latest.itemHeight, getScrollLineCount(decoratedState, totalLineCount), latest.minimumSliderSize, latest.deltaY),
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

/**
Merges diff and syntax highlighting results into the latest state. Results for
an older edit are dropped, because a newer edit computes its own results.
*/
export const applyEditDecorations = (latest: DiffViewState, edited: DiffViewState, decorations: EditDecorations): DiffViewState => {
  if (!isSameEdit(latest, edited)) {
    return latest
  }
  return mergeEditDecorations(latest, decorations)
}
