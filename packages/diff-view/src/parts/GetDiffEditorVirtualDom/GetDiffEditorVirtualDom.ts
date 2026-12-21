import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { withAccessibleDiffViewerDom } from '../GetAccessibleDiffViewerDom/GetAccessibleDiffViewerDom.ts'
import { getAriaStatusDom } from '../GetAriaStatusDom/GetAriaStatusDom.ts'
import { getContentLeftDom } from '../GetContentLeftDom/GetContentLeftDom.ts'
import { getContentRightDom } from '../GetContentRightDom/GetContentRightDom.ts'
import { getDiffNoticeDom } from '../GetDiffNoticeDom/GetDiffNoticeDom.ts'
import { getDiffSearchHeaderDom } from '../GetDiffSearchHeaderDom/GetDiffSearchHeaderDom.ts'
import { withGoToLineWidgetDom } from '../GetGoToLineWidgetDom/GetGoToLineWidgetDom.ts'
import { getHighlightRowRanges } from '../GetHighlightRowRanges/GetHighlightRowRanges.ts'
import { isWordWrapActive } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getHunkMarginDom } from '../GetHunkMarginDom/GetHunkMarginDom.ts'
import { getHunkMarginWidth } from '../GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getImageLeftDom } from '../GetImageLeftDom/GetImageLeftDom.ts'
import { getImageRightDom } from '../GetImageRightDom/GetImageRightDom.ts'
import { getInlineDiffEditorVirtualDom } from '../GetInlineDiffEditorVirtualDom/GetInlineDiffEditorVirtualDom.ts'
import { getLineEndingNoticeDom } from '../GetLineEndingNoticeDom/GetLineEndingNoticeDom.ts'
import { getOccurrenceMatches } from '../GetOccurrenceMatches/GetOccurrenceMatches.ts'
import { isReadOnlyMessageVisible } from '../GetReadOnlyMessagePosition/GetReadOnlyMessagePosition.ts'
import { getSashDom } from '../GetSashDom/GetSashDom.ts'
import { getScrollBarDom } from '../GetScrollBarDom/GetScrollBarDom.ts'
import { getSearchMatches } from '../GetSearchMatches/GetSearchMatches.ts'
import { getSearchMatchIndex } from '../GetSearchMatchIndex/GetSearchMatchIndex.ts'
import { getSearchScrollBarMarkers } from '../GetSearchScrollBarMarkers/GetSearchScrollBarMarkers.ts'
import { getSelectionRectCount } from '../GetSelectionRectCount/GetSelectionRectCount.ts'
import { getVisibleRevertRows } from '../GetVisibleRevertRows/GetVisibleRevertRows.ts'
import { getVisibleRowLineCounts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const getHunkActions = (
  state: DiffViewState,
): { readonly hunkMarginDom: readonly VirtualDomNode[]; readonly rowRevertRows: readonly (number | undefined)[] } => {
  const { layout } = state
  const revertRows = getVisibleRevertRows(state)
  if (getHunkMarginWidth(layout) === 0) {
    return { hunkMarginDom: [], rowRevertRows: revertRows }
  }
  return { hunkMarginDom: getHunkMarginDom(revertRows), rowRevertRows: [] }
}

const getRootDom = (childCount: number, className: string): VirtualDomNode => {
  return {
    childCount,
    className,
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    onWheel: DomEventListenerFunctions.HandleWheel,
    type: VirtualDomElements.Div,
  }
}

const getWordWrapClassName = (wordWrap: boolean): string => {
  return wordWrap ? ClassNames.DiffEditorWordWrap : ''
}

const getEditorBodyDom = (diffEditorLayoutClass: string): VirtualDomNode => {
  return {
    childCount: 3,
    className: mergeClassNames(ClassNames.DiffEditorBody, diffEditorLayoutClass),
    type: VirtualDomElements.Div,
  }
}

const getDiffEditorWithSearchDom = (
  diffEditorLayoutClass: string,
  sashLayoutClass: string,
  leftDom: readonly VirtualDomNode[],
  rightDom: readonly VirtualDomNode[],
  hunkMarginDom: readonly VirtualDomNode[],
  scrollBarDom: readonly VirtualDomNode[],
  scrollBarActive: boolean,
  searchQuery: string,
  searchMatchIndex: number,
  searchMatchCount: number,
  noticeDom: readonly VirtualDomNode[],
  wordWrap: boolean,
  ariaAnnouncement: string,
): readonly VirtualDomNode[] => {
  return [
    getRootDom(
      (scrollBarActive ? 4 : 3) + (noticeDom.length > 0 ? 1 : 0) + (hunkMarginDom.length > 0 ? 1 : 0),
      mergeClassNames(
        ClassNames.Viewlet,
        ClassNames.DiffEditor,
        diffEditorLayoutClass,
        ClassNames.DiffEditorWithSearch,
        getWordWrapClassName(wordWrap),
      ),
    ),
    ...noticeDom,
    ...getDiffSearchHeaderDom(searchQuery, searchMatchIndex, searchMatchCount),
    getEditorBodyDom(diffEditorLayoutClass),
    ...leftDom,
    getSashDom(sashLayoutClass),
    ...hunkMarginDom,
    ...rightDom,
    ...scrollBarDom,
    ...getAriaStatusDom(ariaAnnouncement),
  ]
}

const getDiffEditorWithoutSearchDom = (
  diffEditorLayoutClass: string,
  sashLayoutClass: string,
  leftDom: readonly VirtualDomNode[],
  rightDom: readonly VirtualDomNode[],
  hunkMarginDom: readonly VirtualDomNode[],
  scrollBarDom: readonly VirtualDomNode[],
  scrollBarActive: boolean,
  noticeDom: readonly VirtualDomNode[],
  wordWrap: boolean,
  ariaAnnouncement: string,
): readonly VirtualDomNode[] => {
  return [
    getRootDom(
      (scrollBarActive ? 5 : 4) + (noticeDom.length > 0 ? 1 : 0) + (hunkMarginDom.length > 0 ? 1 : 0),
      mergeClassNames(ClassNames.Viewlet, ClassNames.DiffEditor, diffEditorLayoutClass, getWordWrapClassName(wordWrap)),
    ),
    ...noticeDom,
    ...leftDom,
    getSashDom(sashLayoutClass),
    ...hunkMarginDom,
    ...rightDom,
    ...scrollBarDom,
    ...getAriaStatusDom(ariaAnnouncement),
  ]
}

const getComputedDiffVirtualDom = (state: DiffViewState): readonly VirtualDomNode[] => {
  const {
    allowedLinkSchemes,
    ariaAnnouncement,
    contentLeft,
    contentRight,
    diffMode,
    errorLeftCodeFrame,
    errorLeftMessage,
    errorLeftStack,
    errorRightCodeFrame,
    errorRightMessage,
    errorRightStack,
    hideUnchangedRegions,
    imageSrcLeft,
    imageSrcRight,
    inlineChanges,
    inputValue,
    itemHeight,
    layout,
    lineEndingNotice,
    lineNumbers,
    maxLineY,
    minLineY,
    renderIndicators = true,
    renderModeLeft,
    renderModeRight,
    scrollBarActive,
    searchMatchIndex: storedSearchMatchIndex,
    searchQuery,
    searchVisible,
    secondaryCursorsRight,
    showWhitespace,
    tokenizedLinesLeft,
    tokenizedLinesRight,
    totalLineCount,
    totalLineCountLeft,
    totalLineCountRight,
    uriLeft,
    uriRight,
    visibleLinesLeft,
    visibleLinesRight,
  } = state
  const canRenderInline = diffMode === 'inline' && renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
  const noticeDom = lineEndingNotice ? getLineEndingNoticeDom(lineEndingNotice) : []
  const searchMatches = getSearchMatches(state)
  const occurrenceMatches = getOccurrenceMatches(state)
  const searchMatchIndex = getSearchMatchIndex(storedSearchMatchIndex, searchMatches.length)
  // RenderCss positions the markers using the same row count.
  const searchMarkers = getSearchScrollBarMarkers(searchMatches, totalLineCount)
  // Revert actions are only offered when the modified side is editable text.
  const hunks = renderModeRight === 'text' && !errorRightMessage ? getHunks(inlineChanges) : []
  const wordWrap = isWordWrapActive(state)
  const rowLineCounts = getVisibleRowLineCounts(state)
  if (canRenderInline) {
    return getInlineDiffEditorVirtualDom(
      contentLeft,
      contentRight,
      lineNumbers,
      minLineY,
      maxLineY,
      searchVisible,
      searchQuery,
      showWhitespace,
      tokenizedLinesLeft,
      tokenizedLinesRight,
      hunks,
      hideUnchangedRegions,
      searchMatches,
      searchMatchIndex,
      searchMarkers,
      lineEndingNotice,
      renderIndicators,
      rowLineCounts,
      wordWrap,
      ariaAnnouncement,
      inputValue,
      getSelectionRectCount(state),
      occurrenceMatches,
    )
  }
  const { hunkMarginDom, rowRevertRows } = getHunkActions(state)

  const showLineNumbers = lineNumbers && renderModeLeft === 'text' && renderModeRight === 'text'
  const diffEditorLayoutClass = layout === 'vertical' ? ClassNames.DiffEditorVertical : ClassNames.DiffEditorHorizontal
  const sashLayoutClass = layout === 'vertical' ? ClassNames.SashHorizontal : ClassNames.SashVertical
  const leftDom =
    renderModeLeft === 'image' && !errorLeftMessage
      ? getImageLeftDom(uriLeft, imageSrcLeft)
      : getContentLeftDom({
          allowedLinkSchemes,
          contentLeft,
          errorCodeFrame: errorLeftCodeFrame,
          errorMessage: errorLeftMessage,
          errorStack: errorLeftStack,
          inlineChanges,
          itemHeight,
          lineNumbers: showLineNumbers,
          maxLineY,
          minLineY,
          readOnlyMessageVisible: isReadOnlyMessageVisible(state),
          renderIndicators,
          rowLineCounts,
          searchRanges: getHighlightRowRanges(searchMatches, searchMatchIndex, occurrenceMatches, 'left', minLineY, maxLineY),
          selectionRectCount: getSelectionRectCount(state, 'left'),
          tokenizedLines: tokenizedLinesLeft,
          totalLineCount: totalLineCountLeft,
          visibleLines: visibleLinesLeft,
        })
  const rightDom =
    renderModeRight === 'image' && !errorRightMessage
      ? getImageRightDom(uriRight, imageSrcRight)
      : getContentRightDom({
          allowedLinkSchemes,
          contentRight,
          editable: true,
          errorCodeFrame: errorRightCodeFrame,
          errorMessage: errorRightMessage,
          errorStack: errorRightStack,
          inlineChanges,
          inputValue,
          itemHeight,
          lineNumbers: showLineNumbers,
          maxLineY,
          minLineY,
          renderIndicators,
          revertRows: rowRevertRows,
          rowLineCounts,
          searchRanges: getHighlightRowRanges(searchMatches, searchMatchIndex, occurrenceMatches, 'right', minLineY, maxLineY),
          secondaryCursorCount: secondaryCursorsRight.length,
          selectionRectCount: getSelectionRectCount(state),
          tokenizedLines: tokenizedLinesRight,
          totalLineCount: totalLineCountRight,
          visibleLines: visibleLinesRight,
        })
  const scrollBarDom = scrollBarActive ? getScrollBarDom(searchMarkers) : []
  if (searchVisible) {
    return getDiffEditorWithSearchDom(
      diffEditorLayoutClass,
      sashLayoutClass,
      leftDom,
      rightDom,
      hunkMarginDom,
      scrollBarDom,
      scrollBarActive,
      searchQuery,
      searchMatchIndex,
      searchMatches.length,
      noticeDom,
      wordWrap,
      ariaAnnouncement,
    )
  }
  return getDiffEditorWithoutSearchDom(
    diffEditorLayoutClass,
    sashLayoutClass,
    leftDom,
    rightDom,
    hunkMarginDom,
    scrollBarDom,
    scrollBarActive,
    noticeDom,
    wordWrap,
    ariaAnnouncement,
  )
}

export const getDiffEditorVirtualDom = (state: DiffViewState): readonly VirtualDomNode[] => {
  const { diffNotice, layout, maxComputationTime, maxFileSize } = state
  if (!diffNotice) {
    return withGoToLineWidgetDom(state, withAccessibleDiffViewerDom(state, getComputedDiffVirtualDom(state)))
  }
  // A stopped diff shows only the notice, never a partial or wrong diff, in both diff modes.
  const diffEditorLayoutClass = layout === 'vertical' ? ClassNames.DiffEditorVertical : ClassNames.DiffEditorHorizontal
  return [
    getRootDom(1, mergeClassNames(ClassNames.Viewlet, ClassNames.DiffEditor, diffEditorLayoutClass)),
    ...getDiffNoticeDom(diffNotice, maxFileSize, maxComputationTime),
  ]
}
