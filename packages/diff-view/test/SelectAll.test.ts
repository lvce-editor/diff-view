import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getSelectedText } from '../src/parts/GetSelectedText/GetSelectedText.ts'
import { selectAll } from '../src/parts/SelectAll/SelectAll.ts'

const createState = (overrides: Partial<DiffViewState>): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'one\n\nthree',
    contentRight: 'one\n\nthree\nfour\n',
    ...overrides,
  }
}

test('selectAll selects the whole modified file and drops secondary cursors', (): void => {
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    secondaryCursorsRight: [{ cursorColumnIndex: 1, cursorRowIndex: 3 }],
  })

  const result = selectAll(state)

  expect(result.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 4 })
  expect(result.secondaryCursorsRight).toStrictEqual([])
  expect(result.selectionAnchorLeft).toBeUndefined()
  expect(getSelectedText(result)).toBe('one\n\nthree\nfour\n')
})

test('selectAll selects the whole original file when the original side has focus', (): void => {
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    lineEndingLeft: '\r\n',
  })

  const result = selectAll(state)

  expect(result.selectionAnchorLeft).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(result.leftEditor).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 2 })
  expect(result.selectionAnchorRight).toBeUndefined()
  expect(getSelectedText(result)).toBe('one\r\n\r\nthree')
})

test('selectAll of an empty file selects nothing to copy', (): void => {
  const state = createState({
    contentRight: '',
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
  })

  expect(getSelectedText(selectAll(state))).toBe('')
})
