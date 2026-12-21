import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { clamp } from '../Clamp/Clamp.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { setContentRight } from '../SetContentRight/SetContentRight.ts'

export interface SelectionRange {
  readonly end: CursorPosition
  readonly start: CursorPosition
}

const clampPosition = (lines: readonly string[], position: CursorPosition): CursorPosition => {
  const cursorRowIndex = clamp(position.cursorRowIndex, 0, lines.length - 1)
  const cursorColumnIndex = clamp(position.cursorColumnIndex, 0, lines[cursorRowIndex].length)
  return { cursorColumnIndex, cursorRowIndex }
}

const comparePositions = (a: CursorPosition, b: CursorPosition): number => {
  return a.cursorRowIndex - b.cursorRowIndex || a.cursorColumnIndex - b.cursorColumnIndex
}

// Orders a selection from start to end, clamped to the lines; an empty selection is no selection.
export const getOrderedSelection = (
  lines: readonly string[],
  anchorPosition: CursorPosition,
  activePosition: CursorPosition,
): SelectionRange | undefined => {
  const anchor = clampPosition(lines, anchorPosition)
  const active = clampPosition(lines, activePosition)
  const order = comparePositions(anchor, active)
  if (order === 0) {
    return undefined
  }
  return order < 0 ? { end: active, start: anchor } : { end: anchor, start: active }
}

/**
The selection of the modified side, from its anchor to the primary cursor, ordered from start to end.
Only a single cursor can select; an empty selection is no selection.
*/
export const getSelectionRight = (state: DiffViewState): SelectionRange | undefined => {
  const { contentRight, rightEditor, secondaryCursorsRight, selectionAnchorRight } = state
  if (!selectionAnchorRight || secondaryCursorsRight.length > 0) {
    return undefined
  }
  return getOrderedSelection(getLines(contentRight), selectionAnchorRight, rightEditor)
}

// Whether a position lies inside the selection, including its ends.
export const isPositionInSelection = (selection: SelectionRange | undefined, position: CursorPosition): boolean => {
  if (!selection) {
    return false
  }
  return comparePositions(selection.start, position) <= 0 && comparePositions(position, selection.end) <= 0
}

const getOffset = (lines: readonly string[], position: CursorPosition): number => {
  let offset = 0
  for (let i = 0; i < position.cursorRowIndex; i++) {
    offset += lines[i].length + 1
  }
  return offset + position.cursorColumnIndex
}

/**
Removes the selected text of the modified side and places the cursor where it started.
Returns the same state when nothing is selected.
*/
export const deleteSelectionRight = (state: DiffViewState): DiffViewState => {
  const { contentRight, errorRightMessage, renderModeRight } = state
  const selection = getSelectionRight(state)
  if (!selection || renderModeRight !== 'text' || errorRightMessage) {
    return state
  }
  // Offsets are counted with LF line breaks, like the other edits of the modified side.
  const lines = contentRight.split('\n')
  const startOffset = getOffset(lines, selection.start)
  const endOffset = getOffset(lines, selection.end)
  const nextContentRight = contentRight.slice(0, startOffset) + contentRight.slice(endOffset)
  return setContentRight(state, nextContentRight, '', selection.start)
}
