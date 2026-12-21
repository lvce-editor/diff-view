import { expect, test } from '@jest/globals'
import { setSyncedDeltaX } from '../src/parts/SetSyncedDeltaX/SetSyncedDeltaX.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('setSyncedDeltaX sets the same offset on both panes', (): void => {
  const state = createHorizontalScrollState()

  const result = setSyncedDeltaX(state, 'left', 200)

  expect(result.deltaXLeft).toBe(200)
  expect(result.deltaXRight).toBe(200)
})

test('setSyncedDeltaX clamps the other pane to its own range', (): void => {
  const state = createHorizontalScrollState({ contentLeft: `short\n${'a'.repeat(60)}` })

  const result = setSyncedDeltaX(state, 'right', 500)

  expect(result.deltaXRight).toBe(500)
  expect(result.deltaXLeft).toBe(361)
})

test('setSyncedDeltaX returns the same state when both panes already have the offset', (): void => {
  const state = createHorizontalScrollState({ deltaXLeft: 200, deltaXRight: 200 })

  expect(setSyncedDeltaX(state, 'right', 200)).toBe(state)
})

test('setSyncedDeltaX only scrolls the single pane in inline mode', (): void => {
  const state = createHorizontalScrollState({ diffMode: 'inline' })

  const result = setSyncedDeltaX(state, 'right', 200)

  expect(result.deltaXRight).toBe(200)
  expect(result.deltaXLeft).toBe(0)
})
