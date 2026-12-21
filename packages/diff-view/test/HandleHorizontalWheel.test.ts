import { expect, test } from '@jest/globals'
import { handleHorizontalWheel } from '../src/parts/HandleHorizontalWheel/HandleHorizontalWheel.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('handleHorizontalWheel scrolls both panes on shift + wheel', (): void => {
  const state = createHorizontalScrollState()

  const result = handleHorizontalWheel(state, 'right', 0, 0, 120, true)

  expect(result.deltaXRight).toBe(120)
  expect(result.deltaXLeft).toBe(120)
})

test('handleHorizontalWheel scrolls both panes with a horizontal wheel delta over the left pane', (): void => {
  const state = createHorizontalScrollState()

  const result = handleHorizontalWheel(state, 'left', 0, 80, 0, false)

  expect(result.deltaXLeft).toBe(80)
  expect(result.deltaXRight).toBe(80)
})

test('handleHorizontalWheel clamps the other pane to its own range', (): void => {
  // The left pane holds a 60 character line, so its range ends at 361px while the right pane ends at 761px.
  const state = createHorizontalScrollState({ contentLeft: `short\n${'a'.repeat(60)}` })

  const scrolledRight = handleHorizontalWheel(state, 'right', 0, 500, 0, false)

  expect(scrolledRight.deltaXRight).toBe(500)
  expect(scrolledRight.deltaXLeft).toBe(361)

  const scrolledLeft = handleHorizontalWheel(state, 'left', 0, 9_999_999, 0, false)

  expect(scrolledLeft.deltaXLeft).toBe(361)
  expect(scrolledLeft.deltaXRight).toBe(361)
})

test('handleHorizontalWheel leaves the other pane alone when it has no overflow', (): void => {
  const state = createHorizontalScrollState({ contentLeft: 'short' })

  const result = handleHorizontalWheel(state, 'right', 0, 0, 120, true)

  expect(result.deltaXRight).toBe(120)
  expect(result.deltaXLeft).toBe(0)
})

test('handleHorizontalWheel scrolls the single pane in inline mode', (): void => {
  const state = createHorizontalScrollState({ diffMode: 'inline' })

  const result = handleHorizontalWheel(state, 'right', 0, 0, 120, true)

  expect(result.deltaXRight).toBe(120)
  expect(result.deltaXLeft).toBe(0)
})

test('handleHorizontalWheel clamps to the end of the longest line', (): void => {
  const state = createHorizontalScrollState()

  const result = handleHorizontalWheel(state, 'right', 0, 0, 9_999_999, true)

  // The right pane is 24px narrower for the hunk margin, so its end is 24px further.
  expect(result.deltaXRight).toBe(785)
})

test('handleHorizontalWheel clamps at the start', (): void => {
  const state = createHorizontalScrollState({ deltaXLeft: 50 })

  const result = handleHorizontalWheel(state, 'left', 0, -500, 0, false)

  expect(result.deltaXLeft).toBe(0)
})

test('handleHorizontalWheel converts line deltas to pixels', (): void => {
  const state = createHorizontalScrollState()

  const result = handleHorizontalWheel(state, 'left', 1, 3, 0, false)

  expect(result.deltaXLeft).toBe(60)
})

test('handleHorizontalWheel ignores vertical scrolling without shift', (): void => {
  const state = createHorizontalScrollState()

  expect(handleHorizontalWheel(state, 'right', 0, 0, 120, false)).toBe(state)
})

test('handleHorizontalWheel ignores panes whose content fits', (): void => {
  const state = createHorizontalScrollState({ contentRight: 'short' })

  expect(handleHorizontalWheel(state, 'right', 0, 0, 120, true)).toBe(state)
})

test('handleHorizontalWheel returns the same state when already at the end', (): void => {
  const state = createHorizontalScrollState({ deltaXLeft: 761, deltaXRight: 785 })

  expect(handleHorizontalWheel(state, 'right', 0, 0, 120, true)).toBe(state)
})
