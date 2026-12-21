import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CursorConstants from '../CursorConstants/CursorConstants.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics, getWrapColumnCount, isInlineDiffRendered } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getVisualLineOffset, getWrappedLineStarts } from '../GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { getSelectionRight, type SelectionRange } from '../SelectionRight/SelectionRight.ts'

// Position in pixels in the right pane, like the cursor.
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
  readonly viewportWidth: number
}

const getPaneGeometry = (state: DiffViewState): PaneGeometry => {
  const { gutterWidthVariable, itemHeight, lineNumbers, renderModeLeft, renderModeRight } = state
  const showLineNumbers = lineNumbers && renderModeLeft === 'text' && renderModeRight === 'text'
  const { deltaX, viewportWidth } = getHorizontalScrollMetrics(state, 'right')
  return {
    charWidth: CursorConstants.getCharWidth(state),
    deltaX,
    gutterWidth: showLineNumbers ? gutterWidthVariable + CursorConstants.GutterPaddingWidth : 0,
    itemHeight,
    viewportWidth,
  }
}

const getDisplayRow = (documentToDisplay: readonly number[], rowIndex: number): number | undefined => {
  return documentToDisplay[rowIndex]
}

// Parts scrolled out of the pane are cut off, so the highlight never covers the gutter.
const getSegmentRect = (geometry: PaneGeometry, segment: Segment, visualLine: number): SelectionRect | undefined => {
  const { charWidth, deltaX, gutterWidth, itemHeight, viewportWidth } = geometry
  const segmentLeft = CursorConstants.RowPaddingLeft + segment.startColumn * charWidth - deltaX
  const segmentRight = CursorConstants.RowPaddingLeft + segment.endColumn * charWidth + segment.trailingWidth - deltaX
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
Rectangles that highlight the selection of the modified side in the visible rows. Like VS Code,
a selected line break adds the width of one character at the end of its line. Inline mode has no
cursor and shows no selection.
*/
export const getSelectionRects = (state: DiffViewState, rowLineCounts: readonly number[]): readonly SelectionRect[] => {
  const selection = isInlineDiffRendered(state) ? undefined : getSelectionRight(state)
  if (!selection) {
    return []
  }
  const { contentRight, maxLineY, minLineY } = state
  const context: RowContext = {
    geometry: getPaneGeometry(state),
    rowLineCounts,
    selection,
    wrapColumnCount: rowLineCounts.length > 0 ? getWrapColumnCount(state, 'right') : 0,
  }
  const lines = getLines(contentRight)
  const { documentToDisplay } = getDiffRowMap(state).right
  const rects: SelectionRect[] = []
  for (let rowIndex = selection.start.cursorRowIndex; rowIndex <= selection.end.cursorRowIndex; rowIndex++) {
    const displayRow = getDisplayRow(documentToDisplay, rowIndex)
    if (displayRow !== undefined && displayRow >= minLineY && displayRow < maxLineY) {
      rects.push(...getRowRects(context, rowIndex, lines[rowIndex] ?? '', displayRow - minLineY))
    }
  }
  return rects
}
