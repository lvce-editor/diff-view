import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { hideSearch } from '../src/parts/HideSearch/HideSearch.ts'

test('hideSearch hides search', (): void => {
  const state = {
    ...createDefaultState(),
    searchVisible: true,
  }

  const result = hideSearch(state)

  expect(result.searchVisible).toBe(false)
})

test('hideSearch returns focus to the diff editor text and bumps focusVersion', (): void => {
  const state = {
    ...createDefaultState(),
    focus: DiffEditorWhenExpression.FocusDiffSearchInput,
    focusVersion: 2,
    searchVisible: true,
  }

  const result = hideSearch(state)

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorText)
  expect(result.focusVersion).toBe(3)
})
