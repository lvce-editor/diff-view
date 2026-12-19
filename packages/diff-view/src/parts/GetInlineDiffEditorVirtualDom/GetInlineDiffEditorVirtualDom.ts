import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Hunk } from '../Hunk/Hunk.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffEditorButtonsDom } from '../GetDiffEditorButtonsDom/GetDiffEditorButtonsDom.ts'
import { getDiffSearchHeaderDom } from '../GetDiffSearchHeaderDom/GetDiffSearchHeaderDom.ts'
import { getHorizontalScrollBarDom } from '../GetHorizontalScrollBarDom/GetHorizontalScrollBarDom.ts'
import { getInlineDiffIndicatorDom } from '../GetInlineDiffIndicatorDom/GetInlineDiffIndicatorDom.ts'
import { getInlineDiffLineNumberDom } from '../GetInlineDiffLineNumberDom/GetInlineDiffLineNumberDom.ts'
import { getInlineDiffRowDom } from '../GetInlineDiffRowDom/GetInlineDiffRowDom.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getInlinePairedTexts } from '../GetInlinePairedTexts/GetInlinePairedTexts.ts'
import { getInlineRevertRows } from '../GetInlineRevertRows/GetInlineRevertRows.ts'
import { getLineEndingNoticeDom } from '../GetLineEndingNoticeDom/GetLineEndingNoticeDom.ts'
import { getScrollBarDom } from '../GetScrollBarDom/GetScrollBarDom.ts'
import { getSearchRowRanges } from '../GetSearchRowRanges/GetSearchRowRanges.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const inlineDiffEditorClassName = mergeClassNames(ClassNames.Viewlet, ClassNames.DiffEditor, ClassNames.InlineDiffEditor)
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
): readonly VirtualDomNode[] => {
  const rows = getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions)
  const visibleRows = rows.slice(minLineY, maxLineY)
  const visiblePairedTexts = getInlinePairedTexts(rows).slice(minLineY, maxLineY)
  const revertRows = getInlineRevertRows(visibleRows, hunks)
  // The indicator column is rendered unless diffEditor.renderIndicators is false, even without line numbers.
  // Line numbers, indicators, rows and the horizontal scroll bar.
  const contentChildCount = (lineNumbers ? 1 : 0) + (renderIndicators ? 3 : 2)
  const scrollBarActive = visibleRows.length < rows.length
  const rowsChildCount = visibleRows.length
  const buttonsDom = getDiffEditorButtonsDom('inline', showWhitespace, hideUnchangedRegions)
  const lineNumberDom = lineNumbers
    ? [
        {
          childCount: visibleRows.length,
          className: ClassNames.DiffEditorGutter,
          type: VirtualDomElements.Div,
        },
        ...visibleRows.flatMap(getInlineDiffLineNumberDom),
      ]
    : []
  const indicatorDom = renderIndicators
    ? [
        {
          childCount: visibleRows.length,
          className: ClassNames.DiffEditorIndicators,
          type: VirtualDomElements.Div,
        },
        ...visibleRows.flatMap(getInlineDiffIndicatorDom),
      ]
    : []
  const scrollBarDom = scrollBarActive ? getScrollBarDom(searchMarkers) : []
  const searchHeaderDom = searchVisible ? getDiffSearchHeaderDom(searchQuery, searchMatchIndex, searchMatches.length) : []
  const searchRanges = getSearchRowRanges(searchMatches, searchMatchIndex, 'inline', minLineY, maxLineY)
  const noticeDom = lineEndingNotice ? getLineEndingNoticeDom(lineEndingNotice) : []
  return [
    {
      childCount: (scrollBarActive ? 3 : 2) + (searchVisible ? 1 : 0) + (noticeDom.length > 0 ? 1 : 0),
      className: inlineDiffEditorClassName,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    ...noticeDom,
    ...searchHeaderDom,
    {
      childCount: contentChildCount,
      className: inlineDiffEditorContentClassName,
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
      getInlineDiffRowDom(
        row,
        row.lineNumberRight === null ? tokenizedLinesLeft[row.lineNumberLeft! - 1] : tokenizedLinesRight[row.lineNumberRight - 1],
        revertRows[index],
        searchRanges[index],
        visiblePairedTexts[index],
      ),
    ),
    ...getHorizontalScrollBarDom('right'),
    ...buttonsDom,
    ...scrollBarDom,
  ]
}
