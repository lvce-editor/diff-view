import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics, getRightTextOffsets, getWrapColumnCount } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getVisualLineOffset, getWrappedLineStarts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { getSelectionLeft } from '../SelectionLeft/SelectionLeft.ts'
import { getSelectionRight, type SelectionRange } from '../SelectionRight/SelectionRight.ts'

// Position in pixels in the pane of its side; on the modified side like the cursor.
export interface SelectionRect {
  readonly left: number
  readonly top: number
  readonly width: number
}

interface Segment {
  readonly endColumn: number
  readonly lineInRow: number
  readonly startColumn: number
  // Extra width for a selected line break at the end of the segment.
  readonly trailingWidth: number
}

// Splits the selected columns of a wrapped line into one segment per visual line, with columns relative to that visual line.
const getWrappedSegments = (text: string, startColumn: number, endColumn: number, columns: number, trailingWidth: number): readonly Segment[] => {
  const starts = getWrappedLineStarts(text, columns)
  const segments: Segment[] = []
  for (const [lineInRow, lineStart] of starts.entries()) {
    const isLastLine = lineInRow === starts.length - 1
    const lineEnd = isLastLine ? text.length : starts[lineInRow + 1]
    const segmentStart = Math.max(startColumn, lineStart)
    const segmentEnd = Math.min(endColumn, lineEnd)
    const segmentTrailingWidth = isLastLine ? trailingWidth : 0
    if (segmentStart < segmentEnd || (segmentTrailingWidth > 0 && segmentStart <= segmentEnd)) {
      segments.push({
        endColumn: segmentEnd - lineStart,
        lineInRow,
        startColumn: segmentStart - lineStart,
        trailingWidth: segmentTrailingWidth,
      })
    }
  }
  return segments
}

interface PaneGeometry {
  readonly charWidth: number
  readonly deltaX: number
  readonly gutterWidth: number
  readonly itemHeight: number
  readonly rowPadding: number
  readonly viewportWidth: number
}

const getTextOffsets = (state: DiffViewState, side: HorizontalScrollPane): { gutterWidth: number; rowPadding: number } => {
  if (side === 'right') {
    return getRightTextOffsets(state)
  }
  const { gutterWidth, rowPadding } = getHorizontalScrollMetrics(state, 'left')
  return { gutterWidth, rowPadding }
}

const getPaneGeometry = (state: DiffViewState, side: HorizontalScrollPane): PaneGeometry => {
  const { itemHeight } = state
  const { deltaX, viewportWidth } = getHorizontalScrollMetrics(state, side)
  const { gutterWidth, rowPadding } = getTextOffsets(state, side)
  return {
    charWidth: CursorConstants.getCharWidth(state),
    deltaX,
    gutterWidth,
    itemHeight,
    rowPadding,
    viewportWidth,
  }
}

const getDisplayRow = (documentToDisplay: readonly number[], rowIndex: number): number | undefined => {
  return documentToDisplay[rowIndex]
}

// Parts scrolled out of the pane are cut off, so the highlight never covers the gutter.
const getSegmentRect = (geometry: PaneGeometry, segment: Segment, visualLine: number): SelectionRect | undefined => {
  const { charWidth, deltaX, gutterWidth, itemHeight, rowPadding, viewportWidth } = geometry
  const segmentLeft = rowPadding + segment.startColumn * charWidth - deltaX
  const segmentRight = rowPadding + segment.endColumn * charWidth + segment.trailingWidth - deltaX
  const left = Math.max(segmentLeft, 0)
  const right = viewportWidth > 0 ? Math.min(segmentRight, viewportWidth) : segmentRight
  if (right <= left) {
    return undefined
  }
  return {
    left: gutterWidth + left,
    top: (visualLine + segment.lineInRow) * itemHeight,
    width: right - left,
  }
}

interface RowContext {
  readonly geometry: PaneGeometry
  readonly rowLineCounts: readonly number[]
  readonly selection: SelectionRange
  readonly wrapColumnCount: number
}

// Highlights the selected columns of one document line, shown at a row relative to the first visible row.
const getRowRects = (context: RowContext, rowIndex: number, text: string, relativeRow: number): readonly SelectionRect[] => {
  const { geometry, rowLineCounts, selection, wrapColumnCount } = context
  const { end, start } = selection
  const startColumn = rowIndex === start.cursorRowIndex ? start.cursorColumnIndex : 0
  const endColumn = rowIndex === end.cursorRowIndex ? end.cursorColumnIndex : text.length
  const trailingWidth = rowIndex === end.cursorRowIndex ? 0 : geometry.charWidth
  const wrapped = wrapColumnCount > 0 && relativeRow < rowLineCounts.length
  const segments = wrapped
    ? getWrappedSegments(text, startColumn, endColumn, wrapColumnCount, trailingWidth)
    : [{ endColumn, lineInRow: 0, startColumn, trailingWidth }]
  const visualLine = wrapColumnCount > 0 ? getVisualLineOffset(rowLineCounts, relativeRow) : relativeRow
  const rects: SelectionRect[] = []
  for (const segment of segments) {
    const rect = getSegmentRect(geometry, segment, visualLine)
    if (rect) {
      rects.push(rect)
    }
  }
  return rects
}

/**
Rectangles that highlight the selection of one side in the visible rows, the modified side by default.
Like VS Code, a selected line break adds the width of one character at the end of its line. In inline
mode, the selection covers the inserted and unchanged rows of the selected modified lines; the original
side has no selection there.
*/
export const getSelectionRects = (
  state: DiffViewState,
  rowLineCounts: readonly number[],
  side: HorizontalScrollPane = 'right',
): readonly SelectionRect[] => {
  const selection = side === 'left' ? getSelectionLeft(state) : getSelectionRight(state)
  if (!selection) {
    return []
  }
  const { contentLeft, contentRight, maxLineY, minLineY } = state
  const context: RowContext = {
    geometry: getPaneGeometry(state, side),
    rowLineCounts,
    selection,
    wrapColumnCount: rowLineCounts.length > 0 ? getWrapColumnCount(state, side) : 0,
  }
  const lines = getLines(side === 'left' ? contentLeft : contentRight)
  const { documentToDisplay } = getDiffRowMap(state)[side]
  const rects: SelectionRect[] = []
  for (let rowIndex = selection.start.cursorRowIndex; rowIndex <= selection.end.cursorRowIndex; rowIndex++) {
    const displayRow = getDisplayRow(documentToDisplay, rowIndex)
    if (displayRow !== undefined && displayRow >= minLineY && displayRow < maxLineY) {
      rects.push(...getRowRects(context, rowIndex, lines[rowIndex] ?? '', displayRow - minLineY))
    }
  }
  return rects
}
