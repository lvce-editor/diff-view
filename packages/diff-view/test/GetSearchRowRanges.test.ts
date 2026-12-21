import { expect, test } from '@jest/globals'
import { getSearchRowRanges } from '../src/parts/GetSearchRowRanges/GetSearchRowRanges.ts'

test('getSearchRowRanges groups visible matches of one side by relative row and marks the current match', (): void => {
  const matches = [
    { end: 5, row: 0, side: 'left' as const, start: 0 },
    { end: 5, row: 1, side: 'right' as const, start: 0 },
    { end: 5, row: 2, side: 'left' as const, start: 0 },
    { end: 12, row: 2, side: 'left' as const, start: 7 },
    { end: 5, row: 9, side: 'left' as const, start: 0 },
  ]
  const result = getSearchRowRanges(matches, 3, 'left', 1, 5)
  expect(result).toHaveLength(2)
  expect(result[0]).toBeUndefined()
  expect(result[1]).toStrictEqual([
    { className: 'DiffSearchMatch', end: 5, start: 0 },
    { className: 'DiffSearchMatch DiffSearchMatchCurrent', end: 12, start: 7 },
  ])
})
