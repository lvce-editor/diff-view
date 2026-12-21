import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { findNextMatch } from '../src/parts/FindNextMatch/FindNextMatch.ts'
import { findPreviousMatch } from '../src/parts/FindPreviousMatch/FindPreviousMatch.ts'

const lineCount = 2500
const needleLineIndices: readonly number[] = [0, 999, 1999]

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  const lines = Array.from({ length: lineCount }, (_, index) => {
    if (needleLineIndices.includes(index)) {
      return `needle ${index + 1}`
    }
    return `line ${index + 1}`
  })
  const content = lines.join('\n')
  return {
    ...createDefaultState(),
    contentLeft: '',
    contentRight: content,
    height: 400,
    itemHeight: 20,
    maxLineY: 20,
    minLineY: 0,
    renderModeLeft: 'image',
    scrollBarActive: true,
    searchQuery: 'needle',
    searchVisible: true,
    totalLineCount: lineCount,
    totalLineCountLeft: 1,
    totalLineCountRight: lineCount,
    ...overrides,
  }
}

test('findNextMatch moves to the next match and scrolls it into view', (): void => {
  const result = findNextMatch(createState())
  expect(result.searchMatchIndex).toBe(1)
  expect(result.minLineY).toBeLessThanOrEqual(999)
  expect(result.maxLineY).toBeGreaterThan(999)
  expect(result.visibleLinesRight.some((line) => line.lineNumber === 1000)).toBe(true)
})

test('findNextMatch wraps around to the first match', (): void => {
  const result = findNextMatch(createState({ deltaY: 1990 * 20, maxLineY: 2010, minLineY: 1990, searchMatchIndex: 2 }))
  expect(result.searchMatchIndex).toBe(0)
  expect(result.minLineY).toBe(0)
})

test('findPreviousMatch wraps around to the last match', (): void => {
  const result = findPreviousMatch(createState())
  expect(result.searchMatchIndex).toBe(2)
  expect(result.minLineY).toBeLessThanOrEqual(1999)
  expect(result.maxLineY).toBeGreaterThan(1999)
})

test('findPreviousMatch moves to the previous match', (): void => {
  const result = findPreviousMatch(createState({ searchMatchIndex: 2 }))
  expect(result.searchMatchIndex).toBe(1)
})

test('findNextMatch does not scroll when the match is already visible', (): void => {
  const state = createState({ deltaY: 990 * 20, maxLineY: 1010, minLineY: 990 })
  const result = findNextMatch(state)
  expect(result.searchMatchIndex).toBe(1)
  expect(result.minLineY).toBe(990)
})

test('findNextMatch does nothing without matches', (): void => {
  const state = createState({ searchQuery: 'missing' })
  expect(findNextMatch(state)).toBe(state)
  expect(findPreviousMatch(state)).toBe(state)
})

test('findNextMatch does not scroll when the content fits', (): void => {
  const state = createState({ contentRight: 'needle\nneedle', scrollBarActive: false, totalLineCount: 2, totalLineCountRight: 2 })
  const result = findNextMatch(state)
  expect(result.searchMatchIndex).toBe(1)
  expect(result.minLineY).toBe(0)
})
