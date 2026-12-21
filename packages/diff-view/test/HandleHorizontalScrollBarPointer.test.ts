import { expect, test } from '@jest/globals'
import { getHorizontalScrollMetrics } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { handleHorizontalScrollBarPointerDown } from '../src/parts/HandleHorizontalScrollBarPointerDown/HandleHorizontalScrollBarPointerDown.ts'
import { handleHorizontalScrollBarPointerMove } from '../src/parts/HandleHorizontalScrollBarPointerMove/HandleHorizontalScrollBarPointerMove.ts'
import { handleHorizontalScrollBarPointerUp } from '../src/parts/HandleHorizontalScrollBarPointerUp/HandleHorizontalScrollBarPointerUp.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('pointer down on the thumb starts dragging without scrolling', (): void => {
  const state = createHorizontalScrollState()

  const result = handleHorizontalScrollBarPointerDown(state, 'left', 37 + 10)

  expect(result).toMatchObject({
    deltaXLeft: 0,
    horizontalScrollBarDragOffsetX: 10,
    horizontalScrollBarDragPane: 'left',
  })
})

test('pointer down on the track centers the thumb on the pointer', (): void => {
  const state = createHorizontalScrollState()
  const { thumbWidth } = getHorizontalScrollMetrics(state, 'right')

  const result = handleHorizontalScrollBarPointerDown(state, 'right', 338 + 263)

  expect(result.deltaXRight).toBe(785)
  expect(result.deltaXLeft).toBe(761)
  expect(result.horizontalScrollBarDragPane).toBe('right')
  expect(result.horizontalScrollBarDragOffsetX).toBeCloseTo(thumbWidth)
})

test('pointer down does nothing when the pane does not overflow', (): void => {
  const state = createHorizontalScrollState({ contentLeft: 'short' })

  expect(handleHorizontalScrollBarPointerDown(state, 'left', 100)).toBe(state)
})

test('dragging the thumb scrolls both panes', (): void => {
  const state = createHorizontalScrollState()
  const { thumbWidth } = getHorizontalScrollMetrics(state, 'left')
  const dragging = handleHorizontalScrollBarPointerDown(state, 'left', 37)

  const moved = handleHorizontalScrollBarPointerMove(dragging, 37 + (263 - thumbWidth) / 2)

  expect(moved.deltaXLeft).toBe(Math.round(761 / 2))
  expect(moved.deltaXRight).toBe(Math.round(761 / 2))

  const released = handleHorizontalScrollBarPointerUp(moved, 37 + 263)

  expect(released).toMatchObject({
    deltaXLeft: 761,
    deltaXRight: 761,
    horizontalScrollBarDragOffsetX: 0,
    horizontalScrollBarDragPane: '',
  })
})

test('pointer move and up are ignored when not dragging', (): void => {
  const state = createHorizontalScrollState()

  expect(handleHorizontalScrollBarPointerMove(state, 200)).toBe(state)
  expect(handleHorizontalScrollBarPointerUp(state, 200)).toBe(state)
})
