import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getHunkMarginWidth } from '../GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getLongestLineColumnCount } from '../GetLongestLineWidth/GetLongestLineWidth.ts'
import { getSashWidth } from '../GetPaneWidths/GetPaneWidths.ts'
import * as ScrollBarConstants from '../ScrollBarConstants/ScrollBarConstants.ts'

export interface HorizontalScrollMetrics {
  // Left edge of the visible rows area in client coordinates.
  readonly clientLeft: number
  // The applied offset, clamped to the scrollable range.
  readonly deltaX: number
  readonly gutterWidth: number
  readonly maxDeltaX: number
  // Width of the vertical scroll bar that overlays the right edge of the pane.
  readonly overlayWidth: number
  // Horizontal padding on both sides of each row.
  readonly rowPadding: number
  readonly thumbLeft: number
  readonly thumbWidth: number
  readonly viewportWidth: number
}

export const InlineRowPaddingLeft = 8
const InlineGutterExtraWidth = 9

export const isInlineDiffRendered = (state: DiffViewState): boolean => {
  const { diffMode, errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight } = state
  return diffMode === 'inline' && renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
}

const isTextPane = (state: DiffViewState, pane: HorizontalScrollPane): boolean => {
  const { errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight } = state
  if (pane === 'left') {
    return renderModeLeft === 'text' && !errorLeftMessage
  }
  return renderModeRight === 'text' && !errorRightMessage
}

const getOverlayWidth = (state: DiffViewState, pane: HorizontalScrollPane, inline: boolean): number => {
  const { layout, scrollBarActive } = state
  if (!scrollBarActive) {
    return 0
  }
  if (inline || pane === 'right' || layout === 'vertical') {
    return ScrollBarConstants.ScrollBarWidth + ScrollBarConstants.ScrollBarRight
  }
  return 0
}

const getThumb = (viewportWidth: number, contentWidth: number, deltaX: number, maxDeltaX: number): { thumbLeft: number; thumbWidth: number } => {
  if (maxDeltaX <= 0 || viewportWidth <= 0) {
    return { thumbLeft: 0, thumbWidth: viewportWidth }
  }
  const thumbWidth = Math.min(Math.max((viewportWidth * viewportWidth) / contentWidth, ScrollBarConstants.MinimumHorizontalThumbWidth), viewportWidth)
  const thumbLeft = (deltaX / maxDeltaX) * (viewportWidth - thumbWidth)
  return { thumbLeft, thumbWidth }
}

interface PaneGeometry {
  readonly clientLeft: number
  readonly contentColumnCount: number
  readonly gutterWidth: number
  readonly paneWidth: number
  readonly rowPadding: number
}

const getInlineGeometry = (state: DiffViewState): PaneGeometry => {
  const { contentLeft, contentRight, gutterWidthVariable, lineNumbers, renderIndicators = true, width, x } = state
  const lineNumberWidth = lineNumbers ? gutterWidthVariable * 2 + InlineGutterExtraWidth + CursorConstants.GutterPaddingWidth : 0
  // Hidden indicators (diffEditor.renderIndicators: false) take no columns.
  const indicatorWidth = renderIndicators ? CursorConstants.IndicatorColumnWidth : 0
  const gutterWidth = lineNumberWidth + indicatorWidth
  return {
    clientLeft: x + gutterWidth,
    contentColumnCount: Math.max(getLongestLineColumnCount(contentLeft), getLongestLineColumnCount(contentRight)),
    gutterWidth,
    paneWidth: width,
    rowPadding: InlineRowPaddingLeft,
  }
}

const getSideBySideGeometry = (state: DiffViewState, pane: HorizontalScrollPane): PaneGeometry => {
  const { contentLeft, contentRight, gutterWidthVariable, layout, leftWidth, lineNumbers, renderModeLeft, renderModeRight, rightWidth, width, x } =
    state
  const showLineNumbers = lineNumbers && renderModeLeft === 'text' && renderModeRight === 'text'
  // The right pane starts after the hunk margin, so its scroll origin and width exclude it.
  const hunkMarginWidth = pane === 'right' ? getHunkMarginWidth(layout) : 0
  const sideWidth = pane === 'left' ? leftWidth : rightWidth - hunkMarginWidth
  const paneWidth = layout === 'vertical' ? width : sideWidth
  const paneLeft = layout === 'vertical' || pane === 'left' ? x : x + leftWidth + getSashWidth() + hunkMarginWidth
  const gutterWidth = showLineNumbers ? gutterWidthVariable + CursorConstants.GutterPaddingWidth : 0
  return {
    clientLeft: paneLeft + gutterWidth,
    contentColumnCount: getLongestLineColumnCount(pane === 'left' ? contentLeft : contentRight),
    gutterWidth,
    paneWidth,
    rowPadding: CursorConstants.RowPaddingLeft,
  }
}

export interface TextOffsets {
  // Width of the line numbers, and in inline mode the indicator column, left of the rows.
  readonly gutterWidth: number
  // Padding left of the row text.
  readonly rowPadding: number
}

/**
Where the text of the modified side starts: the right pane, or the single pane in inline mode.
The cursor and the selection are drawn at these offsets.
*/
export const getRightTextOffsets = (state: DiffViewState): TextOffsets => {
  const { gutterWidth, rowPadding } = isInlineDiffRendered(state) ? getInlineGeometry(state) : getSideBySideGeometry(state, 'right')
  return { gutterWidth, rowPadding }
}

const emptyMetrics: HorizontalScrollMetrics = {
  clientLeft: 0,
  deltaX: 0,
  gutterWidth: 0,
  maxDeltaX: 0,
  overlayWidth: 0,
  rowPadding: 0,
  thumbLeft: 0,
  thumbWidth: 0,
  viewportWidth: 0,
}

// With word wrap, rows reserve room for the vertical scroll bar on the right, so text never wraps beneath it.
export const WordWrapScrollBarSpace = ScrollBarConstants.ScrollBarWidth + ScrollBarConstants.ScrollBarRight

export const isWordWrapActive = (state: DiffViewState): boolean => {
  const { errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight, wordWrap } = state
  return wordWrap && renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
}

/**
Returns how many characters fit on one visual line of a wrapped pane. Inline mode has a single pane, addressed as 'right'.
Returns 0 when word wrap is not active.
*/
export const getWrapColumnCount = (state: DiffViewState, pane: HorizontalScrollPane): number => {
  const { charWidth } = state
  if (!isWordWrapActive(state) || charWidth <= 0) {
    return 0
  }
  const { gutterWidth, paneWidth, rowPadding } = isInlineDiffRendered(state) ? getInlineGeometry(state) : getSideBySideGeometry(state, pane)
  // One pixel of slack keeps rounding from fitting one more character than the browser does.
  const textWidth = paneWidth - gutterWidth - rowPadding * 2 - WordWrapScrollBarSpace - 1
  return Math.max(Math.floor(textWidth / charWidth), 1)
}

/**
Computes the horizontal scroll range of one pane. Inline mode has a single pane, addressed as 'right'.
The stored offset can exceed the range after a resize or an edit, so the applied offset is clamped here.
*/
export const getHorizontalScrollMetrics = (state: DiffViewState, pane: HorizontalScrollPane): HorizontalScrollMetrics => {
  const inline = isInlineDiffRendered(state)
  if (inline && pane === 'left') {
    return emptyMetrics
  }
  if (!inline && !isTextPane(state, pane)) {
    return emptyMetrics
  }
  const { clientLeft, contentColumnCount, gutterWidth, paneWidth, rowPadding } = inline
    ? getInlineGeometry(state)
    : getSideBySideGeometry(state, pane)
  const overlayWidth = getOverlayWidth(state, pane, inline)
  const viewportWidth = Math.max(paneWidth - gutterWidth - overlayWidth, 0)
  const { charWidth, deltaXLeft, deltaXRight } = state
  // Wrapped rows never extend past the viewport, so there is nothing to scroll horizontally.
  const contentWidth = contentColumnCount === 0 || isWordWrapActive(state) ? 0 : contentColumnCount * charWidth + rowPadding * 2
  const maxDeltaX = Math.max(Math.ceil(contentWidth - viewportWidth), 0)
  const storedDeltaX = pane === 'left' ? deltaXLeft : deltaXRight
  const deltaX = Math.min(Math.max(storedDeltaX, 0), maxDeltaX)
  const { thumbLeft, thumbWidth } = getThumb(viewportWidth, contentWidth, deltaX, maxDeltaX)
  return {
    clientLeft,
    deltaX,
    gutterWidth,
    maxDeltaX,
    overlayWidth,
    rowPadding,
    thumbLeft,
    thumbWidth,
    viewportWidth,
  }
}
