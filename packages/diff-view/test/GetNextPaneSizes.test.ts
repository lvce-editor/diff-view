import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getNextPaneSizes } from '../src/parts/GetNextPaneSizes/GetNextPaneSizes.ts'

test('getNextPaneSizes preserves the current pane ratio for horizontal layout', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 150,
    rightWidth: 50,
  }

  expect(getNextPaneSizes(state, 'horizontal', 404, 100)).toStrictEqual({
    leftWidth: 302,
    rightWidth: 101,
  })
})

test('getNextPaneSizes uses height for vertical layout', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 150,
    rightWidth: 50,
  }

  expect(getNextPaneSizes(state, 'vertical', 404, 204)).toStrictEqual({
    leftWidth: 152,
    rightWidth: 51,
  })
})

test('getNextPaneSizes falls back to equal panes without existing pane sizes', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 0,
    rightWidth: 0,
  }

  expect(getNextPaneSizes(state, 'horizontal', 304, 100)).toStrictEqual({
    leftWidth: 151,
    rightWidth: 152,
  })
})
