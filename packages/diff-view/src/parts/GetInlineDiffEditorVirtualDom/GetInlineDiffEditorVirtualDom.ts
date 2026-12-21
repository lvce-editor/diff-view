import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Hunk } from '../Hunk/Hunk.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getAriaStatusDom } from '../GetAriaStatusDom/GetAriaStatusDom.ts'
import { getCursorDom } from '../GetCursorDom/GetCursorDom.ts'
import { getDiffSearchHeaderDom } from '../GetDiffSearchHeaderDom/GetDiffSearchHeaderDom.ts'
import { getHighlightRowRanges } from '../GetHighlightRowRanges/GetHighlightRowRanges.ts'
import { getHorizontalScrollBarDom } from '../GetHorizontalScrollBarDom/GetHorizontalScrollBarDom.ts'
import { getInlineDiffIndicatorDom } from '../GetInlineDiffIndicatorDom/GetInlineDiffIndicatorDom.ts'
import { getInlineDiffLineNumberDom } from '../GetInlineDiffLineNumberDom/GetInlineDiffLineNumberDom.ts'
import { getInlineDiffRowDom } from '../GetInlineDiffRowDom/GetInlineDiffRowDom.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getInlinePairedTexts } from '../GetInlinePairedTexts/GetInlinePairedTexts.ts'
import { getInlineRevertRows } from '../GetInlineRevertRows/GetInlineRevertRows.ts'
import { getInputWrapperDom } from '../GetInputWrapperDom/GetInputWrapperDom.ts'
import { getLineEndingNoticeDom } from '../GetLineEndingNoticeDom/GetLineEndingNoticeDom.ts'
import { getScrollBarDom } from '../GetScrollBarDom/GetScrollBarDom.ts'
import { getRowLinesClassName } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const inlineDiffEditorClassName = mergeClassNames(ClassNames.Viewlet, ClassNames.DiffEditor, ClassNames.InlineDiffEditor)
const inlineDiffEditorWordWrapClassName = mergeClassNames(inlineDiffEditorClassName, ClassNames.DiffEditorWordWrap)

// Adds the height class of a wrapped row to the first node of a row.
const withRowLines = (dom: readonly VirtualDomNode[], lineCount: number | undefined): readonly VirtualDomNode[] => {
  const rowLinesClassName = getRowLinesClassName(lineCount)
  if (!rowLinesClassName) {
    return dom
  }
  const [node, ...rest] = dom
  return [{ ...node, className: mergeClassNames(node.className, rowLinesClassName) }, ...rest]
}
const inlineDiffEditorContentClassName = mergeClassNames(ClassNames.DiffEditorContent, ClassNames.InlineDiffEditorContent)

export const getInlineDiffEditorVirtualDom = (
  contentLeft: string,
  contentRight: string,
  lineNumbers: boolean,
  minLineY: number,
  maxLineY: number,
  searchVisible: boolean,
  searchQuery: string,
  showWhitespace: boolean,
  tokenizedLinesLeft: readonly TokenizedLine[],
  tokenizedLinesRight: readonly TokenizedLine[],
  hunks: readonly Hunk[] = [],
  hideUnchangedRegions = false,
  searchMatches: readonly SearchMatch[] = [],
  searchMatchIndex = -1,
  searchMarkers: readonly number[] = [],
  lineEndingNotice = '',
  renderIndicators = true,
  // Visual line counts of wrapped rows, indexed like the visible rows. Empty without word wrap.
  rowLineCounts: readonly number[] = [],
  wordWrap = false,
  ariaAnnouncement = '',
  // Text typed since the cursor was placed; the hidden text area that receives typing keeps it.
  inputValue = '',
  selectionRectCount = 0,
  // Occurrences of the selected word, drawn under the search highlights.
  occurrenceMatches: readonly SearchMatch[] = [],
): readonly VirtualDomNode[] => {
  const rows = getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions)
  const visibleRows = rows.slice(minLineY, maxLineY)
  const visiblePairedTexts = getInlinePairedTexts(rows).slice(minLineY, maxLineY)
  const revertRows = getInlineRevertRows(visibleRows, hunks)
  // The indicator column is rendered unless diffEditor.renderIndicators is false, even without line numbers.
  // Line numbers, indicators, rows, the horizontal scroll bar, the cursor layer and the text area.
  // Inserted and unchanged rows are edited as the modified side; the cursor is positioned by RenderCss.
  const contentChildCount = (lineNumbers ? 1 : 0) + (renderIndicators ? 3 : 2) + 2
  const scrollBarActive = visibleRows.length < rows.length
  const rowsChildCount = visibleRows.length
  const lineNumberDom = lineNumbers
    ? [
        {
          childCount: visibleRows.length,
          className: ClassNames.DiffEditorGutter,
          type: VirtualDomElements.Div,
        },
        ...visibleRows.flatMap((row, index) => withRowLines(getInlineDiffLineNumberDom(row), rowLineCounts[index])),
      ]
    : []
  const indicatorDom = renderIndicators
    ? [
        {
          childCount: visibleRows.length,
          className: ClassNames.DiffEditorIndicators,
          type: VirtualDomElements.Div,
        },
        ...visibleRows.flatMap((row, index) => withRowLines(getInlineDiffIndicatorDom(row), rowLineCounts[index])),
      ]
    : []
  const scrollBarDom = scrollBarActive ? getScrollBarDom(searchMarkers) : []
  const searchHeaderDom = searchVisible ? getDiffSearchHeaderDom(searchQuery, searchMatchIndex, searchMatches.length) : []
  const searchRanges = getHighlightRowRanges(searchMatches, searchMatchIndex, occurrenceMatches, 'inline', minLineY, maxLineY)
  const noticeDom = lineEndingNotice ? getLineEndingNoticeDom(lineEndingNotice) : []
  return [
    {
      childCount: (scrollBarActive ? 3 : 2) + (searchVisible ? 1 : 0) + (noticeDom.length > 0 ? 1 : 0),
      className: wordWrap ? inlineDiffEditorWordWrapClassName : inlineDiffEditorClassName,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    ...noticeDom,
    ...searchHeaderDom,
    {
      childCount: contentChildCount,
      className: inlineDiffEditorContentClassName,
      onDblClick: DomEventListenerFunctions.HandleWordDoubleClickRight,
      onPointerDown: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    ...lineNumberDom,
    ...indicatorDom,
    {
      childCount: rowsChildCount,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    ...visibleRows.flatMap((row, index) =>
      withRowLines(
        getInlineDiffRowDom(
          row,
          row.lineNumberRight === null ? tokenizedLinesLeft[row.lineNumberLeft! - 1] : tokenizedLinesRight[row.lineNumberRight - 1],
          revertRows[index],
          searchRanges[index],
          visiblePairedTexts[index],
        ),
        rowLineCounts[index],
      ),
    ),
    ...getHorizontalScrollBarDom('right'),
    ...getCursorDom(0, selectionRectCount),
    ...getInputWrapperDom(inputValue),
    ...scrollBarDom,
    ...getAriaStatusDom(ariaAnnouncement),
  ]
}
