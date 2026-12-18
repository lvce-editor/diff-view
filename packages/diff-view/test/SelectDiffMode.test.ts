import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { selectDiffMode } from '../src/parts/SelectDiffMode/SelectDiffMode.ts'

test('selectDiffMode switches the mode and records the explicit choice', (): void => {
  const result = selectDiffMode(createDefaultState(), 'inline')

  expect(result.diffMode).toBe('inline')
  expect(result.diffModeExplicit).toBe(true)
})

test('selectDiffMode records the choice even when the mode is unchanged', (): void => {
  const result = selectDiffMode(createDefaultState(), 'side-by-side')

  expect(result.diffMode).toBe('side-by-side')
  expect(result.diffModeExplicit).toBe(true)
})
