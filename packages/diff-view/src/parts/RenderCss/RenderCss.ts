import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getSecondaryCursorClassName, getSelectionClassName } from '../GetCursorDom/GetCursorDom.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import {
  getHorizontalScrollMetrics,
  getWrapColumnCount,
  getRightTextOffsets,
  InlineRowPaddingLeft,
  WordWrapScrollBarSpace,
} from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getHunkMarginRowClassName } from '../GetHunkMarginDom/GetHunkMarginDom.ts'
import { getHunkMarginWidth, HunkMarginButtonWidth, HunkMarginWidth } from '../GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getSashWidth } from '../GetPaneWidths/GetPaneWidths.ts'
import { getReadOnlyMessagePosition, type ReadOnlyMessagePosition } from '../GetReadOnlyMessagePosition/GetReadOnlyMessagePosition.ts'
import { getScrollBarThumbTop } from '../GetScrollBarThumbTop/GetScrollBarThumbTop.ts'
import { getSearchMatches } from '../GetSearchMatches/GetSearchMatches.ts'
import { getSearchScrollBarMarkers, getSearchScrollBarMarkerTop } from '../GetSearchScrollBarMarkers/GetSearchScrollBarMarkers.ts'
import { getSelectionRects } from '../GetSelectionRects/GetSelectionRects.ts'
import { getVisibleRevertRows } from '../GetVisibleRevertRows/GetVisibleRevertRows.ts'
import {
  getRowLinesClassName,
  getVisibleRowLineCounts,
  getVisualLineOffset,
  getWrappedPosition,
} from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import * as ScrollBarConstants from '../ScrollBarConstants/ScrollBarConstants.ts'

// Stylesheets of other diff views use the same selectors, so the message position is always set.
const hiddenReadOnlyMessagePosition: ReadOnlyMessagePosition = {
  left: 0,
  top: 0,
}

const getIconMaskUrl = (path: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${path}"/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const getEmptyLineNumberHeights = (visibleLines: readonly VisibleLine[], itemHeight: number, rowLineCounts: readonly number[]): readonly number[] => {
  const heights: number[] = []
  let emptyLineCount = 0

  for (const [index, line] of visibleLines.entries()) {
    if (line.lineNumber === -1) {
      emptyLineCount += rowLineCounts[index] ?? 1
      continue
    }

    if (emptyLineCount === 0) {
      continue
    }

    heights.push(emptyLineCount * itemHeight)
    emptyLineCount = 0
  }

  if (emptyLineCount > 0) {
    heights.push(emptyLineCount * itemHeight)
  }

  return heights
}

const getEmptyLineNumberCss = (
  visibleLinesLeft: readonly VisibleLine[],
  visibleLinesRight: readonly VisibleLine[],
  itemHeight: number,
  rowLineCounts: readonly number[],
): string => {
  const heights = new Set<number>([
    ...getEmptyLineNumberHeights(visibleLinesLeft, itemHeight, rowLineCounts),
    ...getEmptyLineNumberHeights(visibleLinesRight, itemHeight, rowLineCounts),
  ])

  return [...heights]
    .toSorted((a, b) => a - b)
    .map((height) => `.Height-${height} {\n  height: ${height}px;\n}`)
    .join('\n\n')
}

// Wrapped rows, their line numbers and indicators are a whole number of rows tall.
const getRowLinesCss = (rowLineCounts: readonly number[]): string => {
  const lineCounts = new Set(rowLineCounts.filter((lineCount) => lineCount > 1))
  return [...lineCounts]
    .toSorted((a, b) => a - b)
    .map((lineCount) => `.DiffEditor .${getRowLinesClassName(lineCount)} {\n  height: calc(var(--ItemHeight) * ${lineCount});\n}`)
    .join('\n\n')
}

interface CursorPlacement {
  readonly column: number
  readonly row: number
}

// Row (in item heights from the top of the rows) and column at which the cursor is drawn.
const getCursorPlacement = (
  state: DiffViewState,
  cursor: CursorPosition,
  displayRowIndex: number,
  rowLineCounts: readonly number[],
): CursorPlacement => {
  const { contentRight, minLineY } = state
  const relativeRow = displayRowIndex - minLineY
  if (rowLineCounts.length === 0 || relativeRow < 0 || relativeRow >= rowLineCounts.length) {
    return { column: cursor.cursorColumnIndex, row: relativeRow }
  }
  const lineText = getLines(contentRight)[cursor.cursorRowIndex] ?? ''
  const { columnInLine, lineInRow } = getWrappedPosition(lineText, cursor.cursorColumnIndex, getWrapColumnCount(state, 'right'))
  return { column: columnInLine, row: getVisualLineOffset(rowLineCounts, relativeRow) + lineInRow }
}

interface CursorCss {
  readonly hidden: boolean
  readonly left: number
  readonly top: number
}

const getCursorCss = (state: DiffViewState, cursor: CursorPosition, rowLineCounts: readonly number[]): CursorCss => {
  const { itemHeight } = state
  const horizontalScroll = getHorizontalScrollMetrics(state, 'right')
  const { gutterWidth, rowPadding } = getRightTextOffsets(state)
  const displayRowIndex = getDiffRowMap(state).right.documentToDisplay[cursor.cursorRowIndex] ?? cursor.cursorRowIndex
  const placement = getCursorPlacement(state, cursor, displayRowIndex, rowLineCounts)
  const offset = rowPadding + placement.column * CursorConstants.getCharWidth(state) - horizontalScroll.deltaX
  return {
    // The cursor is positioned in the pane, not in the rows, so hide it when it is scrolled out of the rows area.
    hidden: offset < 0 || (horizontalScroll.viewportWidth > 0 && offset > horizontalScroll.viewportWidth),
    left: gutterWidth + offset,
    top: placement.row * itemHeight,
  }
}

// Further cursors (Shift+Alt+Down, Alt+Click) are positioned by their index class.
const getSecondaryCursorsCss = (state: DiffViewState, rowLineCounts: readonly number[]): string => {
  const { secondaryCursorsRight } = state
  return secondaryCursorsRight
    .map((cursor, index) => {
      const { hidden, left, top } = getCursorCss(state, cursor, rowLineCounts)
      return `.DiffEditor .DiffEditorContentRight .EditorCursorRight.${getSecondaryCursorClassName(index)} {
  --CursorLeft: ${left}px;
  --CursorTop: ${top}px;
  display: ${hidden ? 'none' : 'block'};
}`
    })
    .join('\n\n')
}

// Selection highlights (Shift+PageDown, Ctrl+Shift+End, pointer drags) are positioned by their index class.
const getSelectionCss = (state: DiffViewState, rowLineCounts: readonly number[]): string => {
  const right = getSelectionRects(state, rowLineCounts).map(({ left, top, width }, index) => {
    return `.DiffEditor .DiffEditorContentRight .${getSelectionClassName(index)},
.InlineDiffEditor .InlineDiffEditorContent .${getSelectionClassName(index)} {
  left: ${left}px;
  top: ${top}px;
  width: ${width}px;
}`
  })
  const left = getSelectionRects(state, rowLineCounts, 'left').map(({ left, top, width }, index) => {
    return `.DiffEditor .DiffEditorContentLeft .${getSelectionClassName(index)} {
  left: ${left}px;
  top: ${top}px;
  width: ${width}px;
}`
  })
  return [...right, ...left].join('\n\n')
}

const getSearchMarkerCss = (state: DiffViewState): string => {
  const { totalLineCount } = state
  const markers = getSearchScrollBarMarkers(getSearchMatches(state), totalLineCount)
  return markers.map((marker) => `.DiffScrollBarSearchMarker-${marker} {\n  top: ${getSearchScrollBarMarkerTop(marker)};\n}`).join('\n\n')
}

const getPaneSelector = (pane: HorizontalScrollPane): string => {
  return pane === 'left' ? '.DiffEditorContentLeft' : '.DiffEditorContentRight, .InlineDiffEditorContent'
}

const getRowsSelector = (pane: HorizontalScrollPane): string => {
  return pane === 'left' ? '.DiffEditorContentLeft .EditorRow' : '.DiffEditorContentRight .EditorRow,\n.InlineDiffEditorContent .EditorRow'
}

const getScrollBarSelector = (pane: HorizontalScrollPane, suffix = ''): string => {
  return getPaneSelector(pane)
    .split(', ')
    .map((selector) => `${selector} > .DiffEditorHorizontalScrollBar${suffix}`)
    .join(',\n')
}

// The rows of each pane are shifted with text-indent so that row backgrounds and hunk buttons stay in place.
// Stylesheets of other diff views use the same selectors, so every property is always set explicitly.
const getHorizontalScrollCss = (pane: HorizontalScrollPane, metrics: HorizontalScrollMetrics): string => {
  const { deltaX, gutterWidth, maxDeltaX, overlayWidth, thumbLeft, thumbWidth } = metrics
  const scrollBarCss =
    maxDeltaX > 0
      ? `${getScrollBarSelector(pane)} {
  display: block;
  left: ${gutterWidth}px;
  right: ${overlayWidth}px;
}

${getScrollBarSelector(pane, ' > .DiffEditorHorizontalScrollBarThumb')} {
  transform: translateX(${thumbLeft}px);
  width: ${thumbWidth}px;
}`
      : `${getScrollBarSelector(pane)} {
  display: none;
}`
  return `${getRowsSelector(pane)} {
  text-indent: -${deltaX}px;
}

${scrollBarCss}`
}

const getHunkMarginRowCss = (state: DiffViewState, rowLineCounts: readonly number[]): string => {
  const { layout } = state
  if (getHunkMarginWidth(layout) === 0) {
    return ''
  }
  const rules: string[] = []
  for (const [relativeRow, hunkIndex] of getVisibleRevertRows(state).entries()) {
    if (hunkIndex === undefined) {
      continue
    }
    rules.push(`.DiffEditorHunkMargin .${getHunkMarginRowClassName(relativeRow)} {
  top: calc(var(--ItemHeight) * ${getVisualLineOffset(rowLineCounts, relativeRow)});
}`)
  }
  return rules.join('\n\n')
}

export const renderCss = (oldState: DiffViewState, newState: DiffViewState): RenderCommand => {
  const {
    deltaY,
    finalDeltaY,
    gutterWidthVariable,
    height,
    id,
    itemHeight,
    leftWidth,
    rightEditor,
    rightWidth,
    scrollBarBackgroundImage,
    scrollBarHeight,
  } = newState
  const scrollBarThumbTop = getScrollBarThumbTop(height, scrollBarHeight, deltaY, finalDeltaY)
  const { layout } = newState
  const gutterWidth = 'var(--GutterWidth)'
  const gutterPaddingWidth = CursorConstants.GutterPaddingWidth
  const inlineGutterExtraWidth = 9 + gutterPaddingWidth
  const leftHorizontalScroll = getHorizontalScrollMetrics(newState, 'left')
  const rightHorizontalScroll = getHorizontalScrollMetrics(newState, 'right')
  const rowLineCounts = getVisibleRowLineCounts(newState)
  const { hidden: rightCursorHidden, left: rightCursorLeft, top: rightCursorTop } = getCursorCss(newState, rightEditor, rowLineCounts)
  const readOnlyMessagePosition = getReadOnlyMessagePosition(newState, rowLineCounts) ?? hiddenReadOnlyMessagePosition
  // The bundled static app stylesheet (ViewletDiffEditor.css) still defines an amber DiffEditor DiffToken--changed rule with a radius.
  // The removed/inserted rules below use a more specific selector so they win over it. Comments stay out of the CSS string.
  const css = `
:root {
  --DiffBackground: var(--MainBackground);
  --DiffForeground: var(--EditorForeground);
  --DiffGutterBackground: var(--SideBarBackground);
  --DiffGutterForeground: var(--SideBarForeground);
  --DiffLineNumberForeground: var(--DiffEditorLineNumberForeground, rgb(133, 136, 137));
  --DiffIndicatorForeground: var(--DiffLineNumberForeground);
  --DiffSeparatorColor: var(--SideBarBorder);
  --DiffMissingLineBackground: color-mix(in srgb, currentColor 3.5%, transparent);
  --DiffDiagonalFill: var(--DiffEditorDiagonalFill, color-mix(in srgb, currentColor 6%, transparent));
  --DiffDeletionBackground: var(--DiffEditorRemovedLineBackground, rgba(248, 81, 73, 0.2));
  --DiffDeletionForeground: var(--DiffEditorRemovedLineForeground, currentColor);
  --DiffDeletionAccent: var(--DiffEditorRemovedLineAccent, #ff5f6d);
  --DiffInsertionBackground: var(--DiffEditorInsertedLineBackground, rgba(46, 160, 67, 0.22));
  --DiffInsertionForeground: var(--DiffEditorInsertedLineForeground, currentColor);
  --DiffInsertionAccent: var(--DiffEditorInsertedLineAccent, #3fb950);
  --DiffOverviewInsertedForeground: var(--DiffEditorOverviewInsertedForeground, rgba(46, 160, 67, 0.72));
  --DiffOverviewRemovedForeground: var(--DiffEditorOverviewRemovedForeground, rgba(248, 81, 73, 0.72));
  --DiffRemovedTextBackground: var(--DiffEditorRemovedTextBackground, rgba(248, 81, 73, 0.4));
  --DiffInsertedTextBackground: var(--DiffEditorInsertedTextBackground, rgba(46, 160, 67, 0.45));
  --DiffGutterRemovedLineBackground: var(--DiffEditorGutterRemovedLineBackground, var(--DiffDeletionBackground));
  --DiffGutterInsertedLineBackground: var(--DiffEditorGutterInsertedLineBackground, var(--DiffInsertionBackground));
  --DiffButtonBackground: var(--ButtonSecondaryBackground, color-mix(in srgb, currentColor 8%, transparent));
  --DiffButtonForeground: var(--ButtonSecondaryForeground, var(--DiffForeground));
  --DiffButtonBorder: color-mix(in srgb, currentColor 16%, transparent);
  --DiffButtonHoverBackground: var(--ButtonSecondaryHoverBackground, color-mix(in srgb, currentColor 14%, transparent));
  --DiffButtonActiveBackground: var(--InputOptionActiveBackground, rgba(74, 144, 226, 0.24));
  --DiffButtonActiveBorder: var(--InputOptionActiveBorder, rgba(116, 178, 255, 0.58));
  --DiffSearchMatchBackground: rgba(234, 92, 0, 0.33);
  --DiffSearchMatchCurrentBackground: rgba(81, 92, 106, 0.9);
  --DiffSearchMatchCurrentBorder: rgba(116, 135, 159, 1);
  --DiffSearchMatchScrollBarMarker: rgba(209, 134, 22, 0.8);
  --DiffSelectionHighlightBackground: rgba(120, 130, 150, 0.3);
  --ItemHeight: ${itemHeight}px;
  --LeftWidth: ${leftWidth}px;
  --RightWidth: ${rightWidth}px;
  --GutterWidth: ${gutterWidthVariable}px;
  --EditorRowHeight: ${itemHeight}px;
  --ScrollBarHeight: ${scrollBarHeight}px;
  --ScrollBarBackgroundImage: ${scrollBarBackgroundImage};
  --ScrollBarThumbTop: ${scrollBarThumbTop}px;
  --ScrollBarWidth: ${ScrollBarConstants.ScrollBarWidth}px;
  --DiffFontFamily: ${newState.fontFamily};
  --DiffFontSize: ${newState.fontSize}px;
  --DiffLetterSpacing: ${newState.letterSpacing}px;
}


.DiffEditor {
  background: var(--DiffBackground);
  color: var(--DiffForeground);
  display: flex;
  position: relative;
  width: 100%;
}

.DiffEditorWithSearch {
  flex-direction: column;
}

.DiffEditorBody {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.DiffEditorAriaStatus {
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

.DiffLineEndingNotice {
  background: var(--DiffGutterBackground);
  border: 1px solid var(--DiffSeparatorColor);
  border-radius: 4px;
  font: 12px system-ui, sans-serif;
  left: 50%;
  padding: 4px 8px;
  pointer-events: none;
  position: absolute;
  top: 8px;
  transform: translateX(-50%);
  white-space: nowrap;
  z-index: 10;
}

.DiffComputationNotice {
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: column;
  font: 13px system-ui, sans-serif;
  gap: 12px;
  justify-content: center;
  padding: 16px;
  text-align: center;
}

.DiffComputationNoticeButton {
  background: var(--DiffGutterBackground);
  border: 1px solid var(--DiffSeparatorColor);
  border-radius: 4px;
  color: inherit;
  cursor: pointer;
  font: inherit;
  padding: 4px 12px;
}

.DiffSearchHeader {
  align-items: center;
  background: var(--DiffGutterBackground);
  border-bottom: 1px solid var(--DiffSeparatorColor);
  box-sizing: border-box;
  display: flex;
  flex-shrink: 0;
  height: 40px;
  padding: 6px 12px;
}

.DiffSearchInput {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 4px;
  box-sizing: border-box;
  color: var(--DiffForeground);
  font: 13px system-ui, sans-serif;
  height: 28px;
  max-width: 320px;
  min-width: 120px;
  outline: none;
  padding: 0 8px;
  width: 100%;
}

.DiffSearchInput:focus {
  border-color: rgba(116, 178, 255, 0.72);
}

.DiffSearchWidget {
  align-items: center;
  display: flex;
  gap: 8px;
}

.DiffSearchMatchCount {
  font: 12px system-ui, sans-serif;
  white-space: nowrap;
}

.DiffSearchWidgetNoResults .DiffSearchInput {
  border-color: rgba(248, 81, 73, 0.72);
}

.DiffAccessibleViewer {
  background: var(--DiffBackground);
  border-top: 1px solid var(--DiffSeparatorColor);
  bottom: 0;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.36);
  box-sizing: border-box;
  color: var(--DiffForeground);
  font-family: var(--DiffFontFamily);
  font-size: var(--DiffFontSize);
  left: 0;
  max-height: 50%;
  overflow: auto;
  position: absolute;
  right: 0;
  z-index: 15;
}

.DiffAccessibleViewerClose {
  background: transparent;
  border: 0;
  border-radius: 3px;
  color: var(--DiffForeground);
  cursor: pointer;
  font: 14px system-ui, sans-serif;
  height: 22px;
  position: absolute;
  right: 8px;
  top: 0;
  width: 22px;
  z-index: 1;
}

.DiffAccessibleViewerClose::before {
  content: '×';
}

.DiffAccessibleViewerClose:hover,
.DiffAccessibleViewerClose:focus-visible {
  background: var(--DiffButtonHoverBackground);
}

.DiffAccessibleViewerRow {
  display: flex;
  line-height: 22px;
  min-height: 22px;
  padding: 0 8px;
  white-space: pre;
}

.DiffAccessibleViewerHeaderRow {
  background: var(--DiffGutterBackground);
  padding-right: 38px;
}

.DiffAccessibleViewerRow:focus {
  outline: 1px solid var(--FocusOutline, rgba(116, 178, 255, 0.72));
  outline-offset: -1px;
}

.DiffAccessibleViewerRowDeletion {
  background: var(--DiffDeletionBackground);
}

.DiffAccessibleViewerRowInsertion {
  background: var(--DiffInsertionBackground);
}

.DiffAccessibleViewerLineNumber {
  color: var(--DiffLineNumberForeground);
  flex-shrink: 0;
  padding-right: 1ch;
  text-align: right;
  width: 5ch;
}

.DiffAccessibleViewerSign {
  flex-shrink: 0;
  width: 2ch;
}

.DiffGoToLineWidget {
  background: var(--QuickPickBackground, var(--DiffGutterBackground));
  border: 1px solid var(--DiffSeparatorColor);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.36);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 6px;
  left: 50%;
  max-width: calc(100% - 16px);
  padding: 6px;
  position: absolute;
  top: 8px;
  transform: translateX(-50%);
  width: 480px;
  z-index: 20;
}

.DiffGoToLineInput {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(116, 178, 255, 0.72);
  border-radius: 4px;
  box-sizing: border-box;
  color: var(--DiffForeground);
  font: 13px system-ui, sans-serif;
  height: 28px;
  outline: none;
  padding: 0 8px;
  width: 100%;
}

.DiffGoToLineMessage {
  font: 12px system-ui, sans-serif;
  padding: 0 2px;
}

.DiffEditor .DiffSearchMatch {
  background: var(--DiffSearchMatchBackground);
  border-radius: 2px;
}

.DiffEditor .DiffSearchMatchCurrent {
  background: var(--DiffSearchMatchCurrentBackground);
  outline: 1px solid var(--DiffSearchMatchCurrentBorder);
}

.DiffEditor .DiffSelectionHighlight {
  background: var(--DiffSelectionHighlightBackground);
  border-radius: 2px;
}

.DiffEditorActions {
  gap: 2px;
  padding: 0 4px;
}

.DiffEditorCollapseUnchangedToggleActive,
.DiffEditorWhitespaceToggleActive {
  background: var(--DiffButtonActiveBackground);
  outline: 1px solid var(--DiffButtonActiveBorder);
  outline-offset: -1px;
}

.DiffEditorIconInline {
  mask-image: ${getIconMaskUrl('M2 2h12v12H2zm1 1v10h10V3zm1 1h8v1H4zm0 3h8v1H4zm0 3h8v1H4z')};
}

.DiffEditorIconMoreActions {
  mask-image: ${getIconMaskUrl('M3 7h2v2H3zm4 0h2v2H7zm4 0h2v2h-2z')};
}

.DiffEditorIconSwapSides {
  mask-image: ${getIconMaskUrl('M2 5h9.3L9.6 3.3l.7-.7L13.2 5.5l-2.9 2.9-.7-.7L11.3 6H2zm12 6H4.7l1.7 1.7-.7.7-2.9-2.9 2.9-2.9.7.7L4.7 10H14z')};
}

.DiffEditorIconWhitespace {
  mask-image: ${getIconMaskUrl('M6.5 2a3.5 3.5 0 0 0 0 7H7v5h1V3h2v11h1V3h2V2z')};
}

.DiffEditorHorizontal {
  flex-direction: row;
}

.DiffEditorVertical {
  flex-direction: column;
}

.DiffEditorWithSearch.DiffEditorHorizontal,
.DiffEditorWithSearch.DiffEditorVertical {
  flex-direction: column;
}

.DiffEditorBody.DiffEditorVertical {
  flex-direction: column;
}

.DiffEditorBody.DiffEditorHorizontal {
  flex-direction: row;
}

.InlineDiffEditor {
  flex-direction: column;
}

.DiffEditorContent {
  contain: strict;
  height: 100%;
  overflow: hidden;
  /* Text is selected in the diff state, so copying takes it from the file rather than the rendered rows. */
  user-select: none;
  flex-direction: row;
}

.InlineDiffEditorContent {
  display: flex;
  flex-direction: row;
  height: 100%;
  overflow: hidden;
  position: relative;
  user-select: none;
}

.DiffEditorContentLeft,
.DiffEditorContentRight {
  align-items: stretch;
  display: flex;
  flex: none !important;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  position: relative;
}

.DiffEditorGutter {
  background: var(--DiffGutterBackground);
  border-right: 1px solid var(--DiffSeparatorColor);
  box-sizing: border-box;
  color: var(--DiffGutterForeground);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  font-family: var(--DiffFontFamily, monospace);
  font-size: var(--DiffFontSize, 12px);
  font-variant-numeric: tabular-nums;
  letter-spacing: var(--DiffLetterSpacing, 0px);
  overflow: hidden;
  text-align: right;
  user-select: none;
  width: calc(${gutterWidth} + ${gutterPaddingWidth}px);
}

.InlineDiffEditor .DiffEditorGutter {
  width: calc(${gutterWidth} * 2 + ${inlineGutterExtraWidth}px);
}

.InlineDiffEditor .DiffEditorLineNumberRow {
  display: flex;
  padding: 0;
}

.DiffEditorLineNumberColumn {
  box-sizing: border-box;
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  padding: 0 6px;
  text-align: right;
  white-space: pre;
}

.DiffEditorIndicators {
  background: var(--DiffGutterBackground);
  border-right: 1px solid var(--DiffSeparatorColor);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  font-family: var(--DiffFontFamily, monospace);
  font-size: var(--DiffFontSize, 12px);
  letter-spacing: var(--DiffLetterSpacing, 0px);
  overflow: hidden;
  text-align: center;
  user-select: none;
  width: ${CursorConstants.IndicatorColumnWidth}px;
}

.DiffEditorIndicator {
  font-size: ${CursorConstants.IndicatorFontSize}px;
  height: var(--ItemHeight);
  line-height: var(--ItemHeight);
  white-space: pre;
}

.DiffEditor .DiffEditorIndicatorInsertion,
.DiffEditor .DiffEditorIndicatorDeletion {
  color: var(--DiffIndicatorForeground);
}

.DiffEditorLineNumber {
  box-sizing: border-box;
  height: var(--ItemHeight);
  line-height: var(--ItemHeight);
  padding: 0 4px 0 0;
  white-space: pre;
  flex-shrink: 0;
}

.DiffEditorLineNumber:not(.DiffEditorLineNumberRow) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) ${CursorConstants.IndicatorColumnWidth}px;
}

.DiffEditorLineNumberIndicator {
  color: var(--DiffIndicatorForeground);
  font-size: ${CursorConstants.IndicatorFontSize}px;
  grid-column: 2;
  height: var(--ItemHeight);
  line-height: var(--ItemHeight);
  pointer-events: none;
  text-align: center;
  user-select: none;
}

.DiffEditor .DiffEditorLineNumber {
  color: var(--DiffLineNumberForeground);
}

.DiffEditor .DiffEditorLineNumberDeletion,
.DiffEditor .DiffEditorLineNumberInsertion {
  background: transparent;
  color: var(--DiffLineNumberForeground);
}

.DiffEditor .DiffEditorLineNumberMeta {
  color: color-mix(in srgb, currentColor 40%, transparent);
}

.DiffEditorLineNumberEmpty {
  background-color: var(--DiffMissingLineBackground);
  background-image: repeating-linear-gradient(135deg, transparent 0, transparent 5px, var(--DiffDiagonalFill) 5px, var(--DiffDiagonalFill) 6px);
  box-sizing: border-box;
  flex-shrink: 0;
}

${getEmptyLineNumberCss(newState.visibleLinesLeft, newState.visibleLinesRight, itemHeight, rowLineCounts)}

.DiffEditorRows {
  background: var(--DiffBackground);
  contain: layout paint style;
  cursor: text;
  flex: 1 1 auto;
  font-family: var(--DiffFontFamily, monospace);
  font-size: var(--DiffFontSize, 12px);
  height: 100%;
  letter-spacing: var(--DiffLetterSpacing, 0px);
  min-width: 0;
  overflow: hidden;
}

.DiffEditor .EditorRow {
  box-sizing: border-box;
  height: var(--ItemHeight);
  line-height: var(--ItemHeight);
  padding: 0 12px;
  position: relative;
  white-space: pre;
}

.DiffEditorRevertBlock {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 3px;
  color: var(--DiffForeground);
  cursor: pointer;
  display: flex;
  font: 12px system-ui, sans-serif;
  height: var(--ItemHeight);
  justify-content: center;
  left: 0;
  opacity: 0;
  padding: 0;
  position: absolute;
  top: 0;
  width: 12px;
}

.DiffEditorRevertBlock::before {
  content: '→';
}

.DiffEditor .EditorRow:hover > .DiffEditorRevertBlock,
.DiffEditorRevertBlock:hover,
.DiffEditorRevertBlock:focus-visible {
  background: var(--DiffButtonHoverBackground);
  opacity: 1;
}

.DiffEditorStageBlock {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 3px;
  color: var(--DiffForeground);
  cursor: pointer;
  display: flex;
  font: 12px system-ui, sans-serif;
  height: var(--ItemHeight);
  justify-content: center;
  opacity: 0;
  padding: 0;
  position: absolute;
  right: 0;
  top: 0;
  width: 12px;
}

.DiffEditorRevertBlock,
.DiffEditorStageBlock,
.DiffEditor .EditorRow.DiffEditorHiddenLines {
  text-indent: 0;
}

.DiffEditorStageBlock::before {
  content: '+';
}

.DiffEditor .EditorRow:hover > .DiffEditorStageBlock,
.DiffEditorStageBlock:hover,
.DiffEditorStageBlock:focus-visible {
  background: var(--DiffButtonHoverBackground);
  opacity: 1;
}

.DiffEditorHunkMargin {
  flex-shrink: 0;
  position: relative;
  z-index: 2;
  width: ${HunkMarginWidth}px;
}

.DiffEditorHunkMargin .DiffEditorStageBlock {
  left: ${HunkMarginButtonWidth}px;
}

.DiffEditor:hover .DiffEditorHunkMargin .DiffEditorRevertBlock,
.DiffEditor:hover .DiffEditorHunkMargin .DiffEditorStageBlock {
  opacity: 1;
}

.DiffEditorSelections {
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 1;
}

.DiffEditor .DiffEditorSelection {
  background: color-mix(in srgb, var(--EditorSelectionBackground, rgb(38, 79, 120)) 60%, transparent);
  height: var(--ItemHeight);
  position: absolute;
}

.DiffEditor .EditorCursor {
  background: var(--EditorCursorBackground);
  height: var(--ItemHeight);
  left: var(--CursorLeft);
  position: absolute;
  top: var(--CursorTop);
  width: 2px;
}

.EditorCursorRight {
  --CursorLeft: ${rightCursorLeft}px;
  --CursorTop: ${rightCursorTop}px;
}

/* The caret is drawn only while the diff text input owns DOM focus. */
.DiffEditor .EditorCursorRight {
  visibility: hidden;
}

.DiffEditor:has(.DiffEditorInput:focus) .EditorCursorRight {
  visibility: visible;
}

.DiffEditor .DiffEditorContentRight .EditorCursorRight,
.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight {
  display: ${rightCursorHidden ? 'none' : 'block'};
}

.DiffEditorInputWrapper {
  contain: strict;
  height: 0;
  position: absolute;
  width: 0;
  z-index: 1;
}

.DiffEditorInput,
.DiffEditorOriginalInput {
  background: transparent;
  border: 0;
  color: transparent;
  cursor: text;
  height: 0;
  outline: none;
  padding: 0;
  position: absolute;
  width: 0;
}

.DiffEditorReadOnlyMessage {
  background: var(--HoverWidgetBackground, var(--DiffGutterBackground));
  border: 1px solid var(--InputValidationInfoBorder, #007acc);
  border-radius: 3px;
  box-sizing: border-box;
  color: var(--HoverWidgetForeground, var(--DiffForeground));
  height: var(--ItemHeight);
  left: ${readOnlyMessagePosition.left}px;
  line-height: calc(var(--ItemHeight) - 2px);
  padding: 0 4px;
  pointer-events: none;
  position: absolute;
  top: ${readOnlyMessagePosition.top}px;
  white-space: nowrap;
  z-index: 2;
}

.DiffEditor .Deletion {
  background: var(--DiffDeletionBackground);
  box-shadow: inset 3px 0 var(--DiffDeletionAccent);
  color: var(--DiffDeletionForeground);
}

.DiffEditor .Insertion {
  background: var(--DiffInsertionBackground);
  box-shadow: inset 3px 0 var(--DiffInsertionAccent);
  color: var(--DiffInsertionForeground);
}

.DiffEditor .GitButtons {
  background: color-mix(in srgb, currentColor 6%, transparent);
  border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  color: color-mix(in srgb, currentColor 75%, transparent);
  font-size: 12px;
}

.DiffEditor .IncomingChange {
  background: var(--DiffInsertionBackground);
  box-shadow: inset 3px 0 var(--DiffInsertionAccent);
  color: var(--DiffInsertionForeground);
  font-size: 12px;
}

.DiffEditor .DiffToken--changed.DiffToken--removed {
  background: var(--DiffRemovedTextBackground);
  border-radius: 0;
}

.DiffEditor .DiffToken--changed.DiffToken--inserted {
  background: var(--DiffInsertedTextBackground);
  border-radius: 0;
}

.DiffEditorLineMissing {
  background-color: var(--DiffMissingLineBackground);
  background-image: repeating-linear-gradient(135deg, transparent 0, transparent 5px, var(--DiffDiagonalFill) 5px, var(--DiffDiagonalFill) 6px);
  box-shadow: none;
}

.DiffEditor .DiffEditorHiddenLines {
  background: var(--DiffEditorUnchangedRegionBackground, rgba(116, 178, 255, 0.1));
  border-bottom: 1px solid rgba(116, 178, 255, 0.24);
  border-top: 1px solid rgba(116, 178, 255, 0.24);
  color: var(--DiffEditorUnchangedRegionForeground, color-mix(in srgb, currentColor 60%, transparent));
  font: 12px system-ui, sans-serif;
  line-height: calc(var(--ItemHeight) - 2px);
  user-select: none;
}

.ImageContent {
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
  overflow: auto;
}

.EditorRow {
  min-height: var(--EditorRowHeight);
}

.InlineDiffEditor .EditorRow,
.InlineDiffEditor .Insertion,
.InlineDiffEditor .Deletion {
  padding: 0 8px;
}

.Insertion {
  background: var(--DiffInsertionBackground);
}

.Deletion {
  background: var(--DiffDeletionBackground);
}

.ImageElement {
  display: block;
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
}

.DiffEditorContentLeft {
  ${layout === 'vertical' ? 'height: var(--LeftWidth);' : 'width: var(--LeftWidth);'}
}

.DiffEditorContentRight {
  ${layout === 'vertical' ? 'height: var(--RightWidth);' : `width: calc(var(--RightWidth) - ${getHunkMarginWidth(layout)}px);`}
}

.DiffEditorError {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.DiffEditorErrorMessage {
  font-weight: 600;
}

.Sash {
  flex-shrink: 0;
}

.SashVertical {
  cursor: col-resize;
  width: ${getSashWidth()}px;
}

.SashVertical::before {
  content: '';
  inset: 0 -3px;
  position: absolute;
  z-index: 1;
}

.SashHorizontal {
  cursor: row-resize;
  height: ${getSashWidth()}px;
}

.SashHorizontal::before {
  content: '';
  inset: -3px 0;
  position: absolute;
  z-index: 1;
}

.DiffScrollBar {
  background: var(--ScrollBarBackgroundImage);
  background-color: rgba(128, 128, 128, 0.15);
  border-radius: 4px;
  cursor: default;
  height: 100%;
  position: absolute;
  right: 2px;
  top: 0;
  width: var(--ScrollBarWidth);
}

.DiffScrollBarTrack {
  inset: 0;
  position: absolute;
}

.DiffScrollBarSearchMarker {
  background: var(--DiffSearchMatchScrollBarMarker);
  height: 2px;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
}

${getSearchMarkerCss(newState)}

.DiffEditorHorizontalScrollBar {
  bottom: 0;
  cursor: default;
  user-select: none;
  height: ${ScrollBarConstants.HorizontalScrollBarHeight}px;
  left: 0;
  position: absolute;
  right: 0;
  z-index: 2;
}

.DiffEditorHorizontalScrollBarThumb {
  background: var(--ScrollBarSliderBackground, rgba(121, 121, 121, 0.4));
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
}

.DiffEditorHorizontalScrollBarThumb:hover {
  background: var(--ScrollBarSliderHoverBackground, rgba(100, 100, 100, 0.7));
}

${getHorizontalScrollCss('left', leftHorizontalScroll)}

${getHorizontalScrollCss('right', rightHorizontalScroll)}

.DiffScrollBarThumb {
  background: rgba(128, 128, 128, 0.22);
  border: 1px solid rgba(200, 200, 200, 0.55);
  border-radius: 2px;
  box-sizing: border-box;
  cursor: default;
  height: var(--ScrollBarHeight);
  position: absolute;
  top: var(--ScrollBarThumbTop);
  width: 100%;
  z-index: 1;
}

.DiffEditor .Sash {
  contain: none;
  position: relative;
  background: var(--SashBackground, var(--DiffSeparatorColor));
}

.DiffEditor .Sash:hover {
  background: var(--SashHoverBackground, var(--SashHoverBorder, #3d5252));
}

.DiffEditor .Sash {
  opacity: 0;
}

.DiffEditor .Sash:hover {
  opacity: 1;
}

.DiffEditorErrorCodeFrame,
.DiffEditorErrorStack {
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-left: 3px solid rgba(248, 81, 73, 0.6);
  border-radius: 6px;
  box-sizing: border-box;
  color: rgba(255, 255, 255, 0.86);
  font-family: var(--DiffFontFamily, monospace);
  font-size: 12px;
  line-height: 1.5;
  max-width: 100%;
  min-width: 0;
  overflow: auto;
  padding: 8px 10px;
  user-select: text;
  white-space: pre-wrap;
  word-break: break-word;
}

.DiffEditorErrorStackLink {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.DiffEditorWordWrap .EditorRow:not(.DiffEditorHiddenLines) {
  line-break: anywhere;
  overflow: hidden;
  padding-right: ${CursorConstants.RowPaddingLeft + WordWrapScrollBarSpace}px;
  text-indent: 0;
  white-space: break-spaces;
  word-break: break-all;
}

.InlineDiffEditor.DiffEditorWordWrap .EditorRow:not(.DiffEditorHiddenLines) {
  padding-right: ${InlineRowPaddingLeft + WordWrapScrollBarSpace}px;
}

${getRowLinesCss(rowLineCounts)}

${getHunkMarginRowCss(newState, rowLineCounts)}

${getSecondaryCursorsCss(newState, rowLineCounts)}

${getSelectionCss(newState, rowLineCounts)}
`
  return [ViewletCommand.SetCss, id, css]
}
