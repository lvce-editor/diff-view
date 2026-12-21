import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

export interface CursorPosition {
  readonly cursorColumnIndex: number
  readonly cursorRowIndex: number
}

const getLines = (content: string): readonly string[] => {
  return content.split('\n')
}

const clamp = (value: number, max: number): number => {
  return Math.min(Math.max(value, 0), max)
}

const clampCursor = (lines: readonly string[], cursor: CursorPosition): CursorPosition => {
  const cursorRowIndex = clamp(cursor.cursorRowIndex, lines.length - 1)
  const cursorColumnIndex = clamp(cursor.cursorColumnIndex, lines[cursorRowIndex].length)
  return { cursorColumnIndex, cursorRowIndex }
}

const compareCursors = (a: CursorPosition, b: CursorPosition): number => {
  return a.cursorRowIndex - b.cursorRowIndex || a.cursorColumnIndex - b.cursorColumnIndex
}

const isSameCursor = (a: CursorPosition, b: CursorPosition): boolean => {
  return a.cursorRowIndex === b.cursorRowIndex && a.cursorColumnIndex === b.cursorColumnIndex
}

export const hasSecondaryCursors = (state: DiffViewState): boolean => {
  const { secondaryCursorsRight } = state
  return secondaryCursorsRight.length > 0
}

const getOffset = (lines: readonly string[], cursor: CursorPosition): number => {
  let offset = 0
  for (let i = 0; i < cursor.cursorRowIndex; i++) {
    offset += lines[i].length + 1
  }
  return offset + cursor.cursorColumnIndex
}

const getPosition = (content: string, offset: number): CursorPosition => {
  const linesBefore = content.slice(0, offset).split('\n')
  return {
    cursorColumnIndex: (linesBefore.at(-1) || '').length,
    cursorRowIndex: linesBefore.length - 1,
  }
}

// Clamped to the content, without duplicates and without the primary cursor.
const normalizeSecondaryCursors = (
  lines: readonly string[],
  primary: CursorPosition,
  secondary: readonly CursorPosition[],
): readonly CursorPosition[] => {
  const result: CursorPosition[] = []
  for (const cursor of secondary) {
    const clamped = clampCursor(lines, cursor)
    if (!isSameCursor(clamped, primary) && result.every((other) => !isSameCursor(other, clamped))) {
      result.push(clamped)
    }
  }
  return result.toSorted(compareCursors)
}

// The typing buffer belongs to the old cursor positions, so it is cleared and the text area is reset.
const withCursors = (state: DiffViewState, primary: CursorPosition, secondary: readonly CursorPosition[]): DiffViewState => {
  const { contentRight, rightEditor, undoHistory } = state
  const lines = getLines(contentRight)
  const clampedPrimary = clampCursor(lines, primary)
  return {
    ...state,
    inputSource: 0,
    inputValue: '',
    rightEditor: {
      ...rightEditor,
      cursorColumnIndex: clampedPrimary.cursorColumnIndex,
      cursorRowIndex: clampedPrimary.cursorRowIndex,
    },
    secondaryCursorsRight: normalizeSecondaryCursors(lines, clampedPrimary, secondary),
    selectionAnchorRight: undefined,
    // Like a cursor move, changing the cursors starts a new undo stop.
    undoHistory: endUndoStop(undoHistory),
  }
}

const canAddCursor = (state: DiffViewState): boolean => {
  const { diffMode, errorRightMessage, renderModeRight } = state
  return renderModeRight === 'text' && !errorRightMessage && diffMode !== 'inline'
}

const addCursorInRow = (state: DiffViewState, rowIndex: number): DiffViewState => {
  const { contentRight, rightEditor, secondaryCursorsRight } = state
  const lines = getLines(contentRight)
  if (!canAddCursor(state) || rowIndex < 0 || rowIndex >= lines.length) {
    return state
  }
  // Like VS Code, the new cursor keeps the column of the cursor it was added from, as far as the line allows.
  const cursor = { cursorColumnIndex: rightEditor.cursorColumnIndex, cursorRowIndex: rowIndex }
  return withCursors(state, rightEditor, [...secondaryCursorsRight, cursor])
}

/**
Adds a cursor on the line below the lowest cursor (Shift+Alt+Down, Ctrl+Alt+Down).
*/
export const addCursorBelow = (state: DiffViewState): DiffViewState => {
  const { rightEditor, secondaryCursorsRight } = state
  const lowestRow = Math.max(rightEditor.cursorRowIndex, ...secondaryCursorsRight.map((cursor) => cursor.cursorRowIndex))
  return addCursorInRow(state, lowestRow + 1)
}

/**
Adds a cursor on the line above the highest cursor (Shift+Alt+Up, Ctrl+Alt+Up).
*/
export const addCursorAbove = (state: DiffViewState): DiffViewState => {
  const { rightEditor, secondaryCursorsRight } = state
  const highestRow = Math.min(rightEditor.cursorRowIndex, ...secondaryCursorsRight.map((cursor) => cursor.cursorRowIndex))
  return addCursorInRow(state, highestRow - 1)
}

/**
Alt+Click: adds a cursor at the position, or removes the cursor that is already there.
*/
export const toggleCursorAt = (state: DiffViewState, cursor: CursorPosition): DiffViewState => {
  if (!canAddCursor(state)) {
    return state
  }
  const { contentRight, rightEditor, secondaryCursorsRight } = state
  const lines = getLines(contentRight)
  const clamped = clampCursor(lines, cursor)
  const primary = clampCursor(lines, rightEditor)
  const secondary = normalizeSecondaryCursors(lines, primary, secondaryCursorsRight)
  if (secondary.some((other) => isSameCursor(other, clamped))) {
    return withCursors(
      state,
      primary,
      secondary.filter((other) => !isSameCursor(other, clamped)),
    )
  }
  if (isSameCursor(primary, clamped)) {
    if (secondary.length === 0) {
      return state
    }
    // The last added cursor becomes the primary cursor.
    const [nextPrimary] = secondary.slice(-1)
    return withCursors(state, nextPrimary, secondary.slice(0, -1))
  }
  // The clicked position becomes the primary cursor, as in VS Code.
  return withCursors(state, clamped, [...secondary, primary])
}

/**
Escape: keeps only the primary cursor.
*/
export const removeSecondaryCursors = (state: DiffViewState): DiffViewState => {
  if (!hasSecondaryCursors(state)) {
    return state
  }
  const { rightEditor } = state
  return withCursors(state, rightEditor, [])
}

export type MoveCursorFunction = (lines: readonly string[], cursor: CursorPosition) => CursorPosition

/**
Moves every cursor. Cursors that end up at the same position merge.
*/
export const moveAllCursors = (state: DiffViewState, move: MoveCursorFunction): DiffViewState => {
  const { contentRight, rightEditor, secondaryCursorsRight } = state
  const lines = getLines(contentRight)
  const primary = clampCursor(lines, move(lines, clampCursor(lines, rightEditor)))
  const secondary = secondaryCursorsRight.map((cursor) => clampCursor(lines, move(lines, clampCursor(lines, cursor))))
  return withCursors(state, primary, secondary)
}

export interface MultiCursorEdit {
  readonly contentRight: string
  readonly primary: CursorPosition
  readonly secondary: readonly CursorPosition[]
}

/**
Applies the same edit at every cursor. For each cursor, deleteBefore characters before
and deleteAfter characters after it are replaced by text, and the cursor moves behind text.
Ranges of adjacent cursors never overlap.
*/
export const editAtAllCursors = (state: DiffViewState, deleteBefore: number, deleteAfter: number, text: string): MultiCursorEdit => {
  const { contentRight, rightEditor, secondaryCursorsRight } = state
  const lines = getLines(contentRight)
  const primary = clampCursor(lines, rightEditor)
  const secondary = normalizeSecondaryCursors(lines, primary, secondaryCursorsRight)
  const cursors = [primary, ...secondary]
  const offsets = cursors.map((cursor) => getOffset(lines, cursor))
  const order = offsets.map((_, index) => index).toSorted((a, b) => offsets[a] - offsets[b])
  const newOffsets: number[] = []
  let result = ''
  let consumed = 0
  for (const index of order) {
    const offset = offsets[index]
    const start = Math.max(offset - deleteBefore, consumed)
    const end = Math.max(Math.min(offset + deleteAfter, contentRight.length), start)
    result += contentRight.slice(consumed, start) + text
    newOffsets[index] = result.length
    consumed = end
  }
  result += contentRight.slice(consumed)
  const [newPrimary, ...newSecondary] = newOffsets.map((offset) => getPosition(result, offset))
  return {
    contentRight: result,
    primary: newPrimary,
    secondary: normalizeSecondaryCursors(getLines(result), newPrimary, newSecondary),
  }
}
