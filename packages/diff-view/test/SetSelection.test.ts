import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { setSelection } from '../src/parts/SetSelection/SetSelection.ts'

test('setSelection selects the columns on the cursor row and places the cursor at the end', (): void => {
  const state = { ...createDefaultState(), rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 2 } }
  const result = setSelection(state, 1, 4)
  expect(result.rightEditor).toEqual({ cursorColumnIndex: 4, cursorRowIndex: 2 })
  expect(result.selectionAnchorRight).toEqual({ cursorColumnIndex: 1, cursorRowIndex: 2 })
})

test('setSelection with an empty range clears the selection', (): void => {
  const state = { ...createDefaultState(), selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 } }
  const result = setSelection(state, 3, 3)
  expect(result.rightEditor.cursorColumnIndex).toBe(3)
  expect(result.selectionAnchorRight).toBeUndefined()
})
