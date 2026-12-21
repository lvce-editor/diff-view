import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { Hunk } from '../Hunk/Hunk.ts'
import { getGutterWidthVariable } from '../GetGutterWidthVariable/GetGutterWidthVariable.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getHunksAtRow } from '../GetHunksAtRow/GetHunksAtRow.ts'
import { getInlineDiffState } from '../GetInlineDiffState/GetInlineDiffState.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import { loadSyntaxHighlighting } from '../LoadSyntaxHighlighting/LoadSyntaxHighlighting.ts'
import { revertHunks } from '../RevertHunks/RevertHunks.ts'
import { recordEdit } from '../UndoHistory/UndoHistory.ts'

// Reverting uses the same state transition as typing: the modified side changes, the diff is
// recomputed and inputSource becomes User, which lets the host treat the document as edited.
const applyRevert = async (state: DiffViewState, hunks: readonly Hunk[]): Promise<DiffViewState> => {
  const {
    assetDir,
    contentLeft,
    contentRight: contentRightBefore,
    deltaY,
    diffMode,
    errorLeftMessage,
    errorRightMessage,
    height,
    hideUnchangedRegions,
    itemHeight,
    languageIdLeft,
    languageIdRight,
    minimumSliderSize,
    platform,
    renderModeLeft,
    renderModeRight,
    rightEditor,
    savedContentRight,
    totalLineCountLeft,
    undoHistory,
    uriLeft,
    uriRight,
  } = state
  if (renderModeRight !== 'text' || errorRightMessage || hunks.length === 0) {
    return state
  }
  const contentRight = revertHunks(contentLeft, contentRightBefore, hunks)
  if (contentRight === contentRightBefore) {
    return state
  }
  const linesRight = contentRight.split('\n')
  const cursorRowIndex = Math.min(rightEditor.cursorRowIndex, linesRight.length - 1)
  const nextRightEditor = {
    cursorColumnIndex: Math.min(rightEditor.cursorColumnIndex, (linesRight[cursorRowIndex] ?? '').length),
    cursorRowIndex,
  }
  const totalLineCountRight = getLineCount(contentRight)
  const canComputeInlineDiff = renderModeLeft === 'text' && !errorLeftMessage
  const { inlineChanges, totalLineCount } = canComputeInlineDiff
    ? await getInlineDiffState(contentLeft, contentRight, diffMode, hideUnchangedRegions)
    : {
        inlineChanges: [],
        totalLineCount: Math.max(totalLineCountLeft, totalLineCountRight),
      }
  const syntaxHighlightingState = await loadSyntaxHighlighting(contentLeft, contentRight, uriLeft, uriRight, platform, assetDir)
  const revertedState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state
    ...state,
    contentRight,
    gutterWidthVariable: getGutterWidthVariable(Math.max(totalLineCountLeft, totalLineCountRight)),
    inlineChanges,
    inputSource: InputSource.User,
    inputValue: '',
    languageIdLeft: syntaxHighlightingState.languageIdLeft || languageIdLeft,
    languageIdRight: syntaxHighlightingState.languageIdRight || languageIdRight,
    modified: contentRight !== savedContentRight,
    rightEditor: nextRightEditor,
    scrollBarBackgroundImage: getScrollBarBackgroundImage(inlineChanges, totalLineCount, hideUnchangedRegions),
    selectionAnchorRight: undefined,
    tokenizedLinesLeft: syntaxHighlightingState.tokenizedLinesLeft,
    tokenizedLinesRight: syntaxHighlightingState.tokenizedLinesRight,
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
    // Ctrl+Z restores the reverted block, as its own undo stop.
    undoHistory: recordEdit(undoHistory, contentRightBefore, contentRight, rightEditor, nextRightEditor, true),
  }
  const nextState = {
    ...revertedState,
    ...getScrollState(height, itemHeight, getScrollLineCount(revertedState, totalLineCount), minimumSliderSize, deltaY),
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

// Reverts the hunk at the given position in getHunks(inlineChanges).
export const revertBlock = (state: DiffViewState, hunkIndex: number): Promise<DiffViewState> => {
  const { inlineChanges } = state
  const hunk = getHunks(inlineChanges).at(hunkIndex)
  return applyRevert(state, hunk ? [hunk] : [])
}

// Reverts every hunk touching the cursor row. diff-view does not model selections yet,
// so the cursor row stands in for the selection.
export const revertSelectedRanges = (state: DiffViewState): Promise<DiffViewState> => {
  const { inlineChanges, rightEditor } = state
  return applyRevert(state, getHunksAtRow(getHunks(inlineChanges), rightEditor.cursorRowIndex))
}
