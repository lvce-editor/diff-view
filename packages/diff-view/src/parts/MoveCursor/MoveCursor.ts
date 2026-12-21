import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { type CursorPosition, hasSecondaryCursors, moveAllCursors, type MoveCursorFunction } from '../MultiCursor/MultiCursor.ts'
import { revealCursorHorizontally } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'
import { endUndoStop } from '../UndoHistory/UndoHistory.ts'

const getLines = (content: string): readonly string[] => {
  if (!content) {
    return ['']
  }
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

const getLeft: MoveCursorFunction = (lines, { cursorColumnIndex, cursorRowIndex }) => {
  if (cursorColumnIndex > 0) {
    return { cursorColumnIndex: cursorColumnIndex - 1, cursorRowIndex }
  }
  if (cursorRowIndex <= 0) {
    return { cursorColumnIndex, cursorRowIndex }
  }
  const previousRowIndex = cursorRowIndex - 1
  return { cursorColumnIndex: lines[previousRowIndex].length, cursorRowIndex: previousRowIndex }
}

const getRight: MoveCursorFunction = (lines, cursor) => {
  const { cursorColumnIndex, cursorRowIndex } = clampCursor(lines, cursor)
  if (cursorColumnIndex < lines[cursorRowIndex].length) {
    return { cursorColumnIndex: cursorColumnIndex + 1, cursorRowIndex }
  }
  if (cursorRowIndex >= lines.length - 1) {
    return { cursorColumnIndex, cursorRowIndex }
  }
  return { cursorColumnIndex: 0, cursorRowIndex: cursorRowIndex + 1 }
}

const getUp: MoveCursorFunction = (lines, { cursorColumnIndex, cursorRowIndex }) => {
  return { cursorColumnIndex, cursorRowIndex: cursorRowIndex - 1 }
}

const getDown: MoveCursorFunction = (lines, { cursorColumnIndex, cursorRowIndex }) => {
  return { cursorColumnIndex, cursorRowIndex: cursorRowIndex + 1 }
}

const getStartOfLine: MoveCursorFunction = (lines, { cursorRowIndex }) => {
  return { cursorColumnIndex: 0, cursorRowIndex }
}

const getEndOfLine: MoveCursorFunction = (lines, cursor) => {
  const cursorRowIndex = clamp(cursor.cursorRowIndex, lines.length - 1)
  return { cursorColumnIndex: lines[cursorRowIndex].length, cursorRowIndex }
}

const moveCursor = (state: DiffViewState, move: MoveCursorFunction): DiffViewState => {
  if (hasSecondaryCursors(state)) {
    return revealCursorHorizontally(moveAllCursors(state, move))
  }
  const lines = getLines(state.contentRight)
  const { cursorColumnIndex, cursorRowIndex } = clampCursor(lines, move(lines, state.rightEditor))
  if (
    state.rightEditor.cursorColumnIndex === cursorColumnIndex &&
    state.rightEditor.cursorRowIndex === cursorRowIndex &&
    state.selectionAnchorRight === undefined
  ) {
    return state
  }
  return revealCursorHorizontally({
    ...state,
    rightEditor: {
      ...state.rightEditor,
      cursorColumnIndex,
      cursorRowIndex,
    },
    // Moving without Shift ends the selection.
    selectionAnchorRight: undefined,
    undoHistory: endUndoStop(state.undoHistory),
  })
}

export const moveCursorLeft = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getLeft)
}

export const moveCursorRight = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getRight)
}

export const moveCursorUp = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getUp)
}

export const moveCursorDown = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getDown)
}

export const moveCursorToStartOfLine = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getStartOfLine)
}

export const moveCursorToEndOfLine = (state: DiffViewState): DiffViewState => {
  return moveCursor(state, getEndOfLine)
}
