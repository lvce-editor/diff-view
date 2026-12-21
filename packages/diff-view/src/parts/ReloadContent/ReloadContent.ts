import type { DiffNotice } from '../DiffNotice/DiffNotice.ts'
import type { DiffMode, DiffViewState, RenderMode } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { hasByteOrderMark, stripByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { getByteOrderMarkNotice } from '../GetByteOrderMarkNotice/GetByteOrderMarkNotice.ts'
import { getDiffNotice } from '../GetDiffNotice/GetDiffNotice.ts'
import { getGutterWidthVariable } from '../GetGutterWidthVariable/GetGutterWidthVariable.ts'
import { getInlineDiffChangesWithTimeout } from '../GetInlineDiffChangesWithTimeout/GetInlineDiffChangesWithTimeout.ts'
import { getDiffLines } from '../GetInlineDiffState/GetInlineDiffState.ts'
import { getInlineDiffTotalLineCount } from '../GetInlineDiffTotalLineCount/GetInlineDiffTotalLineCount.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import { getLineEndingNotice } from '../GetLineEndingNotice/GetLineEndingNotice.ts'
import { getRenderMode } from '../GetRenderMode/GetRenderMode.ts'
import { getSaveLineEnding } from '../GetSaveLineEnding/GetSaveLineEnding.ts'
import { getScrollBarBackgroundImage } from '../GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getScrollState } from '../GetScrollState/GetScrollState.ts'
import { getDisplayedContent } from '../GetTotalLineCount/GetTotalLineCount.ts'
import { getVisibleLinesState } from '../GetVisibleLinesState/GetVisibleLinesState.ts'
import { getScrollLineCount } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { isBinaryContent } from '../IsBinaryContent/IsBinaryContent.ts'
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

interface LimitedInlineDiffState {
  readonly diffNotice: DiffNotice
  readonly inlineChanges: readonly InlineDiffChange[]
  readonly totalLineCount: number
}

// Computes the diff unless it exceeds the size limit or takes longer than the time limit. A stopped diff
// has no changes, so no partial or wrong diff is shown; the view shows a notice instead.
const getLimitedInlineDiffState = async (
  contentLeft: string,
  contentRight: string,
  diffMode: DiffMode,
  hideUnchangedRegions: boolean,
  initialDiffNotice: DiffNotice,
  maxComputationTime: number,
  fallbackTotalLineCount: number,
): Promise<LimitedInlineDiffState> => {
  if (initialDiffNotice) {
    return { diffNotice: initialDiffNotice, inlineChanges: [], totalLineCount: fallbackTotalLineCount }
  }
  const inlineChanges = await getInlineDiffChangesWithTimeout(getDiffLines(contentLeft), getDiffLines(contentRight), maxComputationTime)
  if (!inlineChanges) {
    return { diffNotice: 'timeout', inlineChanges: [], totalLineCount: fallbackTotalLineCount }
  }
  return {
    diffNotice: '',
    inlineChanges,
    totalLineCount: getInlineDiffTotalLineCount(contentLeft, contentRight, diffMode, hideUnchangedRegions, inlineChanges),
  }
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
    diffLimitsIgnored,
    diffMode,
    height,
    hideUnchangedRegions,
    itemHeight,
    knownImageExtensions,
    maxComputationTime,
    maxFileSize,
    minimumSliderSize,
    minLineY,
    platform,
    uriLeft,
    uriRight,
  } = state
  const renderModeLeft = getRenderMode(uriLeft, knownImageExtensions)
  const renderModeRight = getRenderMode(uriRight, knownImageExtensions)
  // The byte order mark is removed and line endings are normalized before diffing and display, so sides
  // with equal text show no changes. A notice explains why files that differ on disk show no changes.
  const contentLeftWithoutBom = stripByteOrderMark(rawContentLeft)
  const contentRightWithoutBom = stripByteOrderMark(rawContentRight)
  const lineEndingNotice =
    renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
      ? getLineEndingNotice(contentLeftWithoutBom, contentRightWithoutBom) || getByteOrderMarkNotice(rawContentLeft, rawContentRight)
      : ''
  const contentLeft = normalizeLineEndings(contentLeftWithoutBom)
  const contentRight = normalizeLineEndings(contentRightWithoutBom)
  const displayedContentLeft = getDisplayedContent(contentLeft, errorLeftMessage, errorLeftCodeFrame, errorLeftStack)
  const displayedContentRight = getDisplayedContent(contentRight, errorRightMessage, errorRightCodeFrame, errorRightStack)
  const totalLineCountLeft = renderModeLeft === 'image' ? 1 : getLineCount(displayedContentLeft)
  const totalLineCountRight = renderModeRight === 'image' ? 1 : getLineCount(displayedContentRight)
  const gutterWidthVariable = getGutterWidthVariable(Math.max(totalLineCountLeft, totalLineCountRight))
  const fallbackTotalLineCount = Math.max(totalLineCountLeft, totalLineCountRight)
  // Binary text is never diffed as text, and this check ignores the size limits, so Compute Anyway cannot reach it.
  // Image sides keep their image preview, so only text sides are checked.
  const hasBinaryText = (renderModeLeft === 'text' && isBinaryContent(contentLeft)) || (renderModeRight === 'text' && isBinaryContent(contentRight))
  const initialDiffNotice: DiffNotice = hasBinaryText
    ? 'binary'
    : getDiffNotice(contentLeft, contentRight, errorLeftMessage, errorRightMessage, maxFileSize, diffLimitsIgnored)
  const effectiveMaxComputationTime = diffLimitsIgnored ? 0 : maxComputationTime
  const canComputeInlineDiff =
    renderModeLeft === 'text' && renderModeRight === 'text' && ((!errorLeftMessage && !errorRightMessage) || initialDiffNotice === 'providerTooLarge')
  const { diffNotice, inlineChanges, totalLineCount } =
    canComputeInlineDiff || initialDiffNotice === 'binary'
      ? await getLimitedInlineDiffState(
          contentLeft,
          contentRight,
          diffMode,
          hideUnchangedRegions,
          initialDiffNotice,
          effectiveMaxComputationTime,
          fallbackTotalLineCount,
        )
      : {
          diffNotice: '' as const,
          inlineChanges: [],
          totalLineCount: fallbackTotalLineCount,
        }
  // A stopped diff is not shown, so its sides are not highlighted either.
  const canHighlightLeft = renderModeLeft === 'text' && !errorLeftMessage && !diffNotice
  const canHighlightRight = renderModeRight === 'text' && !errorRightMessage && !diffNotice
  const syntaxHighlightingState =
    canHighlightLeft || canHighlightRight ? await loadSyntaxHighlighting(contentLeft, contentRight, uriLeft, uriRight, platform, assetDir) : undefined
  const [imageSrcLeft, imageSrcRight] = await loadImages(renderModeLeft, renderModeRight, errorLeftMessage, errorRightMessage, uriLeft, uriRight)
  const scrollBarBackgroundImage = getScrollBarBackgroundImage(inlineChanges, totalLineCount, hideUnchangedRegions)

  const contentState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    byteOrderMarkLeft: hasByteOrderMark(rawContentLeft),
    byteOrderMarkRight: hasByteOrderMark(rawContentRight),
    contentLeft,
    contentRight,
    diffNotice,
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
    lineEndingLeft: getSaveLineEnding(rawContentLeft),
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
  }
  const nextState = {
    ...contentState,
    ...getScrollState(height, itemHeight, getScrollLineCount(contentState, totalLineCount), minimumSliderSize, minLineY * itemHeight),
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
