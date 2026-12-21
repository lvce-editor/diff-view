import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getFirstChangeRow } from '../src/parts/GetFirstChangeRow/GetFirstChangeRow.ts'

test('getFirstChangeRow returns -1 when there are no inline changes', (): void => {
  const state = { ...createDefaultState(), contentLeft: 'a', contentRight: 'a', inlineChanges: [] }
  expect(getFirstChangeRow(state)).toBe(-1)
})

test('getFirstChangeRow returns -1 when every inline change is unchanged', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'a\nb',
    contentRight: 'a\nb',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 0 },
      { leftIndex: 1, rightIndex: 1, type: 0 },
    ],
  }
  expect(getFirstChangeRow(state)).toBe(-1)
})

test('getFirstChangeRow finds the first changed row in side-by-side mode', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'a\nb\nc',
    contentRight: 'a\nB\nc',
    diffMode: 'side-by-side' as const,
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 0 },
      { leftIndex: 1, rightIndex: 1, type: 2 },
      { leftIndex: 1, rightIndex: 1, type: 1 },
      { leftIndex: 2, rightIndex: 2, type: 0 },
    ],
  }
  expect(getFirstChangeRow(state)).toBe(1)
})

test('getFirstChangeRow finds the first deletion or insertion row in inline mode', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'a\nb\nc',
    contentRight: 'a\nB\nc',
    diffMode: 'inline' as const,
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 0 },
      { leftIndex: 1, rightIndex: 1, type: 2 },
      { leftIndex: 1, rightIndex: 1, type: 1 },
      { leftIndex: 2, rightIndex: 2, type: 0 },
    ],
  }
  expect(getFirstChangeRow(state)).toBe(1)
})
