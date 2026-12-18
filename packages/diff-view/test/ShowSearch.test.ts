import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { showSearch } from '../src/parts/ShowSearch/ShowSearch.ts'

test('showSearch shows search', (): void => {
  const state = createDefaultState()

  const result = showSearch(state)

  expect(result.searchVisible).toBe(true)
})

test('showSearch moves focus to the search input and bumps focusVersion', (): void => {
  const state = {
    ...createDefaultState(),
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: 4,
  }

  const result = showSearch(state)

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffSearchInput)
  expect(result.focusVersion).toBe(5)
})
