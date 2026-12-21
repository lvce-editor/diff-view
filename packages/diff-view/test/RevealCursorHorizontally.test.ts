import { expect, test } from '@jest/globals'
import { getHorizontalScrollMetrics } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { moveCursorToEndOfLine, moveCursorToStartOfLine } from '../src/parts/MoveCursor/MoveCursor.ts'
import { revealColumnRange, revealCursorHorizontally } from '../src/parts/RevealCursorHorizontally/RevealCursorHorizontally.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('moving the cursor to the end of a long line scrolls the right pane to that column', (): void => {
  const state = createHorizontalScrollState({ rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 1 } })

  const result = moveCursorToEndOfLine(state)

  expect(result.rightEditor.cursorColumnIndex).toBe(100)
  // The cursor at 12 + 100 * 10 = 1012px plus the 2px cursor and 12px padding must fit into 263px.
  expect(result.deltaXRight).toBe(761)
  expect(result.deltaXLeft).toBe(761)
})

test('moving the cursor back to the start of the line scrolls back', (): void => {
  const state = createHorizontalScrollState({ deltaXRight: 761, rightEditor: { cursorColumnIndex: 100, cursorRowIndex: 1 } })

  const result = moveCursorToStartOfLine(state)

  expect(result.deltaXRight).toBe(0)
})

test('revealCursorHorizontally scrolls only as far as needed', (): void => {
  const state = createHorizontalScrollState({ rightEditor: { cursorColumnIndex: 30, cursorRowIndex: 1 } })

  const result = revealCursorHorizontally(state)

  expect(result.deltaXRight).toBe(12 + 300 + 2 + 12 - 263)
  expect(result.deltaXLeft).toBe(result.deltaXRight)
})

test('revealCursorHorizontally keeps the state when the cursor is visible', (): void => {
  const state = createHorizontalScrollState({ rightEditor: { cursorColumnIndex: 5, cursorRowIndex: 1 } })

  expect(revealCursorHorizontally(state)).toBe(state)
})

test('revealCursorHorizontally scrolls the single pane in inline mode', (): void => {
  const state = createHorizontalScrollState({ diffMode: 'inline', rightEditor: { cursorColumnIndex: 100, cursorRowIndex: 1 } })

  const result = revealCursorHorizontally(state)

  const { maxDeltaX, viewportWidth } = getHorizontalScrollMetrics(state, 'right')
  // The cursor is at the end of the longest line, so the pane scrolls as far as it can, like the side-by-side pane.
  expect(maxDeltaX).toBe(8 + 1000 + 8 - viewportWidth)
  expect(result.deltaXRight).toBe(maxDeltaX)
  expect(result.deltaXLeft).toBe(0)
})

test('revealColumnRange shows a range to the right of the visible area', (): void => {
  const state = createHorizontalScrollState()

  const result = revealColumnRange(state, 'left', 50, 60)

  // The range ends at 12 + 60 * 10 = 612px; with the right padding it must fit into 263px.
  expect(result.deltaXLeft).toBe(612 + 12 - 263)
  expect(result.deltaXRight).toBe(612 + 12 - 263)
})

test('revealColumnRange shows the start of a range that is wider than the pane', (): void => {
  const state = createHorizontalScrollState()

  const result = revealColumnRange(state, 'left', 10, 90)

  expect(result.deltaXLeft).toBe(100)
})

test('revealColumnRange scrolls back to a range on the left', (): void => {
  const state = createHorizontalScrollState({ deltaXRight: 700 })

  const result = revealColumnRange(state, 'right', 5, 8)

  expect(result.deltaXRight).toBe(50)
})
