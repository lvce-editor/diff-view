import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { selectWordLeft, selectWordRight } from '../src/parts/SelectWord/SelectWord.ts'

test('selectWordRight selects the word under the cursor on the modified side', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'alpha beta',
    rightEditor: { cursorColumnIndex: 7, cursorRowIndex: 0 },
  }
  const result = selectWordRight(state)
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 10, cursorRowIndex: 0 })
  expect(result.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 6, cursorRowIndex: 0 })
})

test('selectWordRight selects a word at explicit row and column arguments', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'alpha\nbeta',
  }
  const result = selectWordRight(state, 1, 2)
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 4, cursorRowIndex: 1 })
  expect(result.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 1 })
})

test('selectWordRight keeps the state when the position has no word', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'a  b',
    rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 0 },
  }
  expect(selectWordRight(state)).toBe(state)
})

test('selectWordLeft selects the word on the original side in side-by-side mode', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'one two',
  }
  const result = selectWordLeft(state, 0, 5)
  expect(result.leftEditor).toStrictEqual({ cursorColumnIndex: 7, cursorRowIndex: 0 })
  expect(result.selectionAnchorLeft).toStrictEqual({ cursorColumnIndex: 4, cursorRowIndex: 0 })
  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
})

test('selectWordLeft keeps the state in inline mode, where the original side is not selectable', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'one two',
    diffMode: 'inline' as const,
  }
  expect(selectWordLeft(state, 0, 1)).toBe(state)
})
