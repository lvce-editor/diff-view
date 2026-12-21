import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SelectionRange } from '../SelectionRight/SelectionRight.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getSelectionLeft } from '../SelectionLeft/SelectionLeft.ts'
import { getSelectionRight } from '../SelectionRight/SelectionRight.ts'

export interface OccurrenceSelection {
  readonly end: number
  // Document line of the selection, in the coordinates of its side.
  readonly line: number
  readonly side: 'left' | 'right'
  readonly start: number
  readonly word: string
}

const wordPattern = /^[A-Za-z0-9_$]+$/

const getWordSelection = (
  side: 'left' | 'right',
  lines: readonly string[],
  selection: SelectionRange | undefined,
): OccurrenceSelection | undefined => {
  if (!selection || selection.start.cursorRowIndex !== selection.end.cursorRowIndex) {
    return undefined
  }
  const line = selection.start.cursorRowIndex
  const start = selection.start.cursorColumnIndex
  const end = selection.end.cursorColumnIndex
  const word = (lines[line] ?? '').slice(start, end)
  return wordPattern.test(word) ? { end, line, side, start, word } : undefined
}

// Two selections are the same when they are the same word at the same place. Highlights follow this value, not the selection rectangles.
export const isSameOccurrenceSelection = (a: OccurrenceSelection | undefined, b: OccurrenceSelection | undefined): boolean => {
  return (
    a === b ||
    (a !== undefined && b !== undefined && a.end === b.end && a.line === b.line && a.side === b.side && a.start === b.start && a.word === b.word)
  )
}

// Only a selection of one whole word on one line has occurrences. The side that has focus decides: a selection
// left on the other side is not used, so clearing the focused selection clears the highlights.
export const getOccurrenceSelection = (state: DiffViewState): OccurrenceSelection | undefined => {
  const { contentLeft, contentRight, diffNotice, focus } = state
  if (diffNotice) {
    return undefined
  }
  if (focus === DiffEditorWhenExpression.FocusDiffEditorOriginal) {
    return getWordSelection('left', getLines(contentLeft), getSelectionLeft(state))
  }
  return getWordSelection('right', getLines(contentRight), getSelectionRight(state))
}
