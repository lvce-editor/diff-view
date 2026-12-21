import { expect, test } from '@jest/globals'
import { findNextMatch } from '../src/parts/FindNextMatch/FindNextMatch.ts'
import { revealSearchMatch } from '../src/parts/RevealSearchMatch/RevealSearchMatch.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('revealSearchMatch scrolls the pane of the match horizontally', (): void => {
  const state = createHorizontalScrollState()

  const result = revealSearchMatch(state, { end: 100, row: 1, side: 'left', start: 95 })

  expect(result.deltaXLeft).toBe(761)
  expect(result.deltaXRight).toBe(761)
})

test('revealSearchMatch uses the single pane for inline matches', (): void => {
  const state = createHorizontalScrollState({ diffMode: 'inline', width: 400 })

  const result = revealSearchMatch(state, { end: 100, row: 2, side: 'inline', start: 95 })

  expect(result.deltaXRight).toBeGreaterThan(0)
  expect(result.deltaXLeft).toBe(0)
})

test('findNextMatch reveals a match at the end of a long line', (): void => {
  const state = createHorizontalScrollState({
    contentRight: `short\n${'b'.repeat(100)}needle`,
    searchQuery: 'needle',
    searchVisible: true,
  })

  const result = findNextMatch(state)

  // The match ends at 12 + 106 * 10 = 1072px, the end of the line.
  expect(result.deltaXRight).toBe(1072 + 12 - 239)
  // The left pane has a 100 character line, so it stops at its own end of 761px.
  expect(result.deltaXLeft).toBe(761)
})
