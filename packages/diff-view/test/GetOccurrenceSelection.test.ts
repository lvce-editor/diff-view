import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getOccurrenceSelection } from '../src/parts/GetOccurrenceSelection/GetOccurrenceSelection.ts'

test('getOccurrenceSelection uses only the focused side', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo bar',
    contentRight: 'foo bar',
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    leftEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    rightEditor: { cursorColumnIndex: 7, cursorRowIndex: 0 },
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 4, cursorRowIndex: 0 },
  }
  expect(getOccurrenceSelection(state)).toStrictEqual({ end: 7, line: 0, side: 'right', start: 4, word: 'bar' })
  expect(getOccurrenceSelection({ ...state, focus: DiffEditorWhenExpression.FocusDiffEditorOriginal })).toStrictEqual({
    end: 3,
    line: 0,
    side: 'left',
    start: 0,
    word: 'foo',
  })
})

test('getOccurrenceSelection ignores a word selected on the unfocused side', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo bar',
    contentRight: 'foo bar',
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    leftEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceSelection(state)).toBeUndefined()
})

test('getOccurrenceSelection has no occurrences for a selection that spans lines', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'foo\nbar',
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 1 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceSelection(state)).toBeUndefined()
})
