import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffItems from '../src/parts/DiffItems/DiffItems.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

test('isEqual returns true for the same state', () => {
  const state = createDefaultState()

  expect(DiffItems.isEqual(state, state)).toBe(true)
})

test('isEqual detects diff results that arrive after the text was already rendered', () => {
  const oldState = { ...createDefaultState(), contentRight: 'beta!' }
  const newState = {
    ...oldState,
    inlineChanges: [{ leftIndex: 0, rightIndex: 0, type: 1 }],
    visibleLinesRight: [{ lineNumber: 1, tokens: [{ text: 'beta!', type: '' }], type: VisibleLineType.Added }],
  }

  expect(DiffItems.isEqual(oldState, newState)).toBe(false)
})

test('isEqual detects syntax highlighting that arrives after the text was already rendered', () => {
  const oldState = { ...createDefaultState(), contentRight: 'const a = 1' }
  const newState = { ...oldState, tokenizedLinesRight: [] }

  expect(DiffItems.isEqual(oldState, newState)).toBe(false)
})

test('isEqual detects a new change announcement', () => {
  const oldState = createDefaultState()
  const newState = { ...oldState, ariaAnnouncement: 'Change 1 of 1: original line 1, 1 lines changed, modified line 1, 1 lines changed' }

  expect(DiffItems.isEqual(oldState, newState)).toBe(false)
})
