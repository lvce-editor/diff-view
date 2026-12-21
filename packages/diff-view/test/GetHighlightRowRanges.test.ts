import { expect, test } from '@jest/globals'
import { getHighlightRowRanges } from '../src/parts/GetHighlightRowRanges/GetHighlightRowRanges.ts'

test('getHighlightRowRanges returns only the search ranges without occurrences', (): void => {
  const searchMatches = [{ end: 3, row: 0, side: 'left' as const, start: 0 }]
  expect(getHighlightRowRanges(searchMatches, 0, [], 'left', 0, 2)).toStrictEqual([
    [{ className: 'DiffSearchMatch DiffSearchMatchCurrent', end: 3, start: 0 }],
  ])
})

test('getHighlightRowRanges draws occurrences under search matches, dropping overlapping ones', (): void => {
  const searchMatches = [{ end: 3, row: 0, side: 'left' as const, start: 0 }]
  const occurrenceMatches = [
    { end: 3, row: 0, side: 'left' as const, start: 0 },
    { end: 7, row: 0, side: 'left' as const, start: 4 },
    { end: 2, row: 1, side: 'right' as const, start: 0 },
  ]
  const result = getHighlightRowRanges(searchMatches, 0, occurrenceMatches, 'left', 0, 2)
  expect(result[0]).toStrictEqual([
    { className: 'DiffSearchMatch DiffSearchMatchCurrent', end: 3, start: 0 },
    { className: 'DiffSelectionHighlight', end: 7, start: 4 },
  ])
  // Rows without a left-side range are absent, like the search ranges.
  expect(result).toHaveLength(1)
})

test('getHighlightRowRanges keeps occurrence ranges sorted by start within a row', (): void => {
  const occurrenceMatches = [
    { end: 9, row: 0, side: 'right' as const, start: 6 },
    { end: 3, row: 0, side: 'right' as const, start: 0 },
  ]
  const result = getHighlightRowRanges([], -1, occurrenceMatches, 'right', 0, 1)
  expect(result[0]).toStrictEqual([
    { className: 'DiffSelectionHighlight', end: 3, start: 0 },
    { className: 'DiffSelectionHighlight', end: 9, start: 6 },
  ])
})
