import type { DiffViewState, RenderMode } from '../DiffViewState/DiffViewState.ts'
import { getGutterWidthVariable } from '../GetGutterWidthVariable/GetGutterWidthVariable.ts'
import { getInlineDiffState } from '../GetInlineDiffState/GetInlineDiffState.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import { getLineEndingNotice } from '../GetLineEndingNotice/GetLineEndingNotice.ts'
import { getRenderMode } from '../GetRenderMode/GetRenderMode.ts'
import { getSaveLineEnding } from '../GetSaveLineEnding/GetSaveLineEnding.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getDisplayedContent } from '../GetTotalLineCount/GetTotalLineCount.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { loadImageSrc } from '../LoadImageSrc/LoadImageSrc.ts'
import { loadSyntaxHighlighting } from '../LoadSyntaxHighlighting/LoadSyntaxHighlighting.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'

const loadImages = async (
  renderModeLeft: RenderMode,
  renderModeRight: RenderMode,
  errorLeftMessage: string,
  errorRightMessage: string,
  uriLeft: string,
  uriRight: string,
): Promise<readonly [string, string]> => {
  return Promise.all([
    renderModeLeft === 'image' && !errorLeftMessage ? loadImageSrc(uriLeft) : Promise.resolve(''),
    renderModeRight === 'image' && !errorRightMessage ? loadImageSrc(uriRight) : Promise.resolve(''),
  ])
}

export const reloadContent = async (
  state: DiffViewState,
  rawContentLeft: string,
  rawContentRight: string,
  errorLeftMessage: string,
  errorLeftCodeFrame: string,
  errorLeftStack: string,
  errorRightMessage: string,
  errorRightCodeFrame: string,
  errorRightStack: string,
): Promise<DiffViewState> => {
  const {
    assetDir,
    diffMode,
    height,
    hideUnchangedRegions,
    itemHeight,
    knownImageExtensions,
    minimumSliderSize,
    minLineY,
    platform,
    uriLeft,
    uriRight,
  } = state
  const renderModeLeft = getRenderMode(uriLeft, knownImageExtensions)
  const renderModeRight = getRenderMode(uriRight, knownImageExtensions)
  // Line endings are normalized before diffing and display, so CRLF and LF sides with equal text show no changes.
  const lineEndingNotice =
    renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
      ? getLineEndingNotice(rawContentLeft, rawContentRight)
      : ''
  const contentLeft = normalizeLineEndings(rawContentLeft)
  const contentRight = normalizeLineEndings(rawContentRight)
  const displayedContentLeft = getDisplayedContent(contentLeft, errorLeftMessage, errorLeftCodeFrame, errorLeftStack)
  const displayedContentRight = getDisplayedContent(contentRight, errorRightMessage, errorRightCodeFrame, errorRightStack)
  const totalLineCountLeft = renderModeLeft === 'image' ? 1 : getLineCount(displayedContentLeft)
  const totalLineCountRight = renderModeRight === 'image' ? 1 : getLineCount(displayedContentRight)
  const gutterWidthVariable = getGutterWidthVariable(Math.max(totalLineCountLeft, totalLineCountRight))
  const canComputeInlineDiff = renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
  const { inlineChanges, totalLineCount } = canComputeInlineDiff
    ? await getInlineDiffState(contentLeft, contentRight, diffMode, hideUnchangedRegions)
    : {
        inlineChanges: [],
        totalLineCount: Math.max(totalLineCountLeft, totalLineCountRight),
      }
  const canHighlightLeft = renderModeLeft === 'text' && !errorLeftMessage
  const canHighlightRight = renderModeRight === 'text' && !errorRightMessage
  const syntaxHighlightingState =
    canHighlightLeft || canHighlightRight ? await loadSyntaxHighlighting(contentLeft, contentRight, uriLeft, uriRight, platform, assetDir) : undefined
  const [imageSrcLeft, imageSrcRight] = await loadImages(renderModeLeft, renderModeRight, errorLeftMessage, errorRightMessage, uriLeft, uriRight)
  const scrollBarBackgroundImage = getScrollBarBackgroundImage(inlineChanges, totalLineCount, hideUnchangedRegions)

  const nextState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    contentLeft,
    contentRight,
    errorLeftCodeFrame,
    errorLeftMessage,
    errorLeftStack,
    errorRightCodeFrame,
    errorRightMessage,
    errorRightStack,
    gutterWidthVariable,
    imageSrcLeft,
    imageSrcRight,
    initial: false,
    inlineChanges,
    languageIdLeft: syntaxHighlightingState?.languageIdLeft || 'unknown',
    languageIdRight: syntaxHighlightingState?.languageIdRight || 'unknown',
    lineEndingNotice,
    lineEndingRight: getSaveLineEnding(rawContentRight),
    // Freshly loaded content matches its source, so nothing is unsaved.
    modified: false,
    renderModeLeft,
    renderModeRight,
    savedContentRight: contentRight,
    scrollBarBackgroundImage,
    tokenizedLinesLeft: syntaxHighlightingState?.tokenizedLinesLeft || [],
    tokenizedLinesRight: syntaxHighlightingState?.tokenizedLinesRight || [],
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
    ...getScrollState(height, itemHeight, totalLineCount, minimumSliderSize, minLineY * itemHeight),
  }

  const { visibleLinesLeft, visibleLinesRight } = getVisibleLinesState({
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
  })

  return {
    ...nextState,
    visibleLinesLeft,
    visibleLinesRight,
  }
}
