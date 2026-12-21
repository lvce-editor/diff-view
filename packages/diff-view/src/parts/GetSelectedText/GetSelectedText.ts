import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getSelectionLeft } from '../SelectionLeft/SelectionLeft.ts'
import { getSelectionRight, type SelectionRange } from '../SelectionRight/SelectionRight.ts'

/**
The side that selects and copies: the original side after it was clicked in side-by-side mode,
otherwise the modified side. Inline mode shows only the modified text as text.
*/
export const getFocusedSide = (state: DiffViewState): HorizontalScrollPane => {
  const { diffMode, focus } = state
  if (diffMode !== 'inline' && focus === DiffEditorWhenExpression.FocusDiffEditorOriginal) {
    return 'left'
  }
  return 'right'
}

const getTextInRange = (lines: readonly string[], selection: SelectionRange, lineEnding: string): string => {
  const { end, start } = selection
  if (start.cursorRowIndex === end.cursorRowIndex) {
    return lines[start.cursorRowIndex].slice(start.cursorColumnIndex, end.cursorColumnIndex)
  }
  const parts = [lines[start.cursorRowIndex].slice(start.cursorColumnIndex)]
  for (let rowIndex = start.cursorRowIndex + 1; rowIndex < end.cursorRowIndex; rowIndex++) {
    parts.push(lines[rowIndex])
  }
  parts.push(lines[end.cursorRowIndex].slice(0, end.cursorColumnIndex))
  return parts.join(lineEnding)
}

/**
The selected text of the focused side, taken from the file content rather than the rendered rows, so
empty lines, rows scrolled out of view and the file's own line ending are kept. Deleted rows of
inline mode belong to the original file and are never part of it. Empty when nothing is selected.
*/
export const getSelectedText = (state: DiffViewState): string => {
  const side = getFocusedSide(state)
  const selection = side === 'left' ? getSelectionLeft(state) : getSelectionRight(state)
  if (!selection) {
    return ''
  }
  const { contentLeft, contentRight, lineEndingLeft, lineEndingRight } = state
  const content = side === 'left' ? contentLeft : contentRight
  const lineEnding = side === 'left' ? lineEndingLeft : lineEndingRight
  return getTextInRange(getLines(content), selection, lineEnding || '\n')
}
