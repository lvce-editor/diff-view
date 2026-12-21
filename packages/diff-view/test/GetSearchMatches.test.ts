import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getSearchMatches } from '../src/parts/GetSearchMatches/GetSearchMatches.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('getSearchMatches returns no matches while search is hidden', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'alpha',
    searchQuery: 'alpha',
    searchVisible: false,
  }
  expect(getSearchMatches(state)).toStrictEqual([])
})

test('getSearchMatches returns no matches for an empty query', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'alpha',
    searchQuery: '',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([])
})

test('getSearchMatches finds matches on both sides ordered by row, left before right', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha one\nbeta\nalpha deleted',
    contentRight: 'alpha one\nbeta\nalpha inserted alpha',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
      { leftIndex: 1, rightIndex: 1, type: InlineDiffChangeType.None },
      { leftIndex: 2, rightIndex: -1, type: InlineDiffChangeType.Deletion },
      { leftIndex: -1, rightIndex: 2, type: InlineDiffChangeType.Insertion },
    ],
    searchQuery: 'alpha',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([
    { end: 5, row: 0, side: 'left', start: 0 },
    { end: 5, row: 0, side: 'right', start: 0 },
    { end: 5, row: 2, side: 'left', start: 0 },
    { end: 5, row: 2, side: 'right', start: 0 },
    { end: 20, row: 2, side: 'right', start: 15 },
  ])
})

test('getSearchMatches uses line indices as rows without inline changes', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'x\nalpha',
    contentRight: 'x\ny\nalpha',
    searchQuery: 'ALPHA',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([
    { end: 5, row: 1, side: 'left', start: 0 },
    { end: 5, row: 2, side: 'right', start: 0 },
  ])
})

test('getSearchMatches skips image and error sides', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'alpha',
    errorRightMessage: 'alpha failed',
    renderModeLeft: 'image' as const,
    searchQuery: 'alpha',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([])
})

test('getSearchMatches counts each inline row once', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha shared\nalpha removed',
    contentRight: 'alpha shared\nalpha added',
    diffMode: 'inline' as const,
    searchQuery: 'alpha',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([
    { end: 5, row: 0, side: 'inline', start: 0 },
    { end: 5, row: 1, side: 'inline', start: 0 },
    { end: 5, row: 2, side: 'inline', start: 0 },
  ])
})

test('getSearchMatches does not match collapsed region placeholders in inline mode', (): void => {
  const lines = Array.from({ length: 20 }, (_, index) => `line ${index}`)
  const state = {
    ...createDefaultState(),
    contentLeft: [...lines, 'old'].join('\n'),
    contentRight: [...lines, 'new'].join('\n'),
    diffMode: 'inline' as const,
    hideUnchangedRegions: true,
    searchQuery: 'hidden',
    searchVisible: true,
  }
  expect(getSearchMatches(state)).toStrictEqual([])
})

test('getSearchMatches reuses the result for the same search state', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'beta',
    searchQuery: 'alpha',
    searchVisible: true,
  }
  const first = getSearchMatches(state)
  const scrolledState = { ...state, deltaY: 20 }
  expect(getSearchMatches(scrolledState)).toBe(first)
  expect(getSearchMatches({ ...state, searchQuery: 'beta' })).not.toBe(first)
})
