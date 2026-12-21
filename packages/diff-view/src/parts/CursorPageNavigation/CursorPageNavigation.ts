import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import { clamp } from '../Clamp/Clamp.ts'
import { ensureRowDisplayed, getDisplayRowRight } from '../EnsureRowDisplayed/EnsureRowDisplayed.ts'
import { isInlineDiffRendered } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { revealCursorHorizontally } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'
import { revealRow } from '../RevealRow/RevealRow.ts'
import { getRowsHeight } from '../RevealRowInCenter/RevealRowInCenter.ts'
import { getSelectionRight } from '../SelectionRight/SelectionRight.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'
import { setDeltaY } from '../SetDeltaY/SetDeltaY.ts'

type GetTarget = (lines: readonly string[], cursor: CursorPosition, pageSize: number) => CursorPosition

const clampCursor = (lines: readonly string[], cursor: CursorPosition): CursorPosition => {
  const cursorRowIndex = clamp(cursor.cursorRowIndex, 0, lines.length - 1)
  const cursorColumnIndex = clamp(cursor.cursorColumnIndex, 0, lines[cursorRowIndex].length)
  return { cursorColumnIndex, cursorRowIndex }
}

// Rows a page moves, like VS Code: the fully visible rows minus two, so some context stays in view.
const getPageSize = (state: DiffViewState): number => {
  const { itemHeight } = state
  return Math.max(Math.floor(getRowsHeight(state) / Math.max(itemHeight, 1)) - 2, 1)
}

const getStartOfDocument = (): CursorPosition => {
  return { cursorColumnIndex: 0, cursorRowIndex: 0 }
}

const getEndOfDocument = (lines: readonly string[]): CursorPosition => {
  const cursorRowIndex = lines.length - 1
  return { cursorColumnIndex: lines[cursorRowIndex].length, cursorRowIndex }
}

const getTop: GetTarget = () => {
  return getStartOfDocument()
}

const getBottom: GetTarget = (lines) => {
  return getEndOfDocument(lines)
}

// Like VS Code, moving up past the first line goes to its start and moving down past the last line goes to its end.
const getPageUp: GetTarget = (lines, cursor, pageSize) => {
  const cursorRowIndex = cursor.cursorRowIndex - pageSize
  if (cursorRowIndex < 0) {
    return getStartOfDocument()
  }
  return { cursorColumnIndex: cursor.cursorColumnIndex, cursorRowIndex }
}

const getPageDown: GetTarget = (lines, cursor, pageSize) => {
  const cursorRowIndex = cursor.cursorRowIndex + pageSize
  if (cursorRowIndex > lines.length - 1) {
    return getEndOfDocument(lines)
  }
  return { cursorColumnIndex: cursor.cursorColumnIndex, cursorRowIndex }
}

// Extending a selection keeps its anchor; a new selection starts at the cursor.
const getAnchor = (state: DiffViewState, cursor: CursorPosition, select: boolean): CursorPosition | undefined => {
  // Inline mode has no cursor or selection to show.
  if (!select || isInlineDiffRendered(state)) {
    return undefined
  }
  const { selectionAnchorRight } = state
  if (selectionAnchorRight && getSelectionRight(state)) {
    return selectionAnchorRight
  }
  return cursor
}

/**
Moves the cursor of the modified side and scrolls it into view. Pages scroll the view by the
same number of rows, so the cursor keeps its place in the viewport where possible.
*/
const navigate = (state: DiffViewState, getTarget: GetTarget, select: boolean, pageDirection: number): DiffViewState => {
  const { contentRight, errorRightMessage, renderModeRight, rightEditor } = state
  if (renderModeRight !== 'text' || errorRightMessage) {
    return state
  }
  const lines = getLines(contentRight)
  const cursor = clampCursor(lines, rightEditor)
  const pageSize = getPageSize(state)
  const target = clampCursor(lines, getTarget(lines, cursor, pageSize))
  const moved: DiffViewState = {
    ...setCursorPosition(state, target.cursorColumnIndex, target.cursorRowIndex),
    // Typing replaces the text typed since the cursor was placed, so the new position starts with an empty input.
    inputValue: '',
    selectionAnchorRight: getAnchor(state, cursor, select),
  }
  const shown = ensureRowDisplayed(moved, target.cursorRowIndex)
  const displayRow = getDisplayRowRight(shown, target.cursorRowIndex) ?? target.cursorRowIndex
  const scrolled = pageDirection === 0 ? shown : setDeltaY(shown, shown.deltaY + pageDirection * pageSize * shown.itemHeight)
  return revealCursorHorizontally(revealRow(scrolled, displayRow))
}

export const cursorTop = (state: DiffViewState): DiffViewState => {
  return navigate(state, getTop, false, 0)
}

export const cursorBottom = (state: DiffViewState): DiffViewState => {
  return navigate(state, getBottom, false, 0)
}

export const cursorPageUp = (state: DiffViewState): DiffViewState => {
  return navigate(state, getPageUp, false, -1)
}

export const cursorPageDown = (state: DiffViewState): DiffViewState => {
  return navigate(state, getPageDown, false, 1)
}

export const cursorTopSelect = (state: DiffViewState): DiffViewState => {
  return navigate(state, getTop, true, 0)
}

export const cursorBottomSelect = (state: DiffViewState): DiffViewState => {
  return navigate(state, getBottom, true, 0)
}

export const cursorPageUpSelect = (state: DiffViewState): DiffViewState => {
  return navigate(state, getPageUp, true, -1)
}

export const cursorPageDownSelect = (state: DiffViewState): DiffViewState => {
  return navigate(state, getPageDown, true, 1)
}
