import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWheel } from '../src/parts/HandleWheel/HandleWheel.ts'

test('handleWheel returns state when scrollbar is inactive', (): void => {
  const state = createDefaultState()

  const result = handleWheel(state, 1, 2)

  expect(result).toBe(state)
})

test('handleWheel updates the shared visible row window', (): void => {
  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    scrollBarActive: true,
    totalLineCount: 10,
  }

  const result = handleWheel(state, 1, 2)

  expect(result).toMatchObject({
    deltaY: 40,
    finalDeltaY: 140,
    maxLineY: 5,
    minLineY: 2,
    scrollBarActive: true,
    scrollBarHeight: 30,
  })
})

test('handleWheel clamps scrolling to the available range', (): void => {
  const state = {
    ...createDefaultState(),
    deltaY: 120,
    finalDeltaY: 140,
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    scrollBarActive: true,
    totalLineCount: 10,
  }

  const result = handleWheel(state, 0, 40)

  expect(result).toMatchObject({
    deltaY: 140,
    maxLineY: 10,
    minLineY: 7,
  })
})

test('handleWheel leaves vertical scrolling to the panes while shift is pressed', (): void => {
  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    scrollBarActive: true,
    totalLineCount: 10,
  }

  expect(handleWheel(state, 0, 40, true)).toBe(state)
})
