import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { toggleWordWrap } from '../src/parts/ToggleWordWrap/ToggleWordWrap.ts'

test('toggleWordWrap turns word wrap on', (): void => {
  const state = {
    ...createDefaultState(),
    wordWrap: false,
  }

  const result = toggleWordWrap(state)

  expect(result.wordWrap).toBe(true)
})

test('toggleWordWrap turns word wrap off', (): void => {
  const state = {
    ...createDefaultState(),
    wordWrap: true,
  }

  const result = toggleWordWrap(state)

  expect(result.wordWrap).toBe(false)
})

test('toggleWordWrap twice restores the original word wrap state', (): void => {
  const state = {
    ...createDefaultState(),
    wordWrap: false,
  }

  const result = toggleWordWrap(toggleWordWrap(state))

  expect(result.wordWrap).toBe(false)
})
