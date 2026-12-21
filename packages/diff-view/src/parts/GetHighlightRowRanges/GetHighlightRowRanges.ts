import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { SearchMatch, SearchSide } from '../SearchMatch/SearchMatch.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getSearchRowRanges } from '../GetSearchRowRanges/GetSearchRowRanges.ts'

type RowRanges = readonly (readonly HighlightRange[] | undefined)[]

const overlaps = (a: HighlightRange, b: HighlightRange): boolean => {
  return a.start < b.end && b.start < a.end
}

// Search highlights take precedence: an occurrence overlapping one is dropped, so each row keeps sorted, disjoint ranges.
const mergeRowRanges = (searchRanges: RowRanges, occurrenceRanges: RowRanges): RowRanges => {
  const length = Math.max(searchRanges.length, occurrenceRanges.length)
  const merged: (readonly HighlightRange[])[] = []
  for (let index = 0; index < length; index++) {
    const searchRow = searchRanges[index] ?? []
    const occurrenceRow = occurrenceRanges[index] ?? []
    const kept = occurrenceRow.filter((range) => searchRow.every((other) => !overlaps(range, other)))
    merged[index] = [...searchRow, ...kept].toSorted((a, b) => a.start - b.start)
  }
  return merged
}

// The highlight ranges of one side for each rendered row: search matches, and occurrences of the selected word underneath.
export const getHighlightRowRanges = (
  searchMatches: readonly SearchMatch[],
  searchMatchIndex: number,
  occurrenceMatches: readonly SearchMatch[],
  side: SearchSide,
  minLineY: number,
  maxLineY: number,
): RowRanges => {
  const searchRanges = getSearchRowRanges(searchMatches, searchMatchIndex, side, minLineY, maxLineY)
  if (occurrenceMatches.length === 0) {
    return searchRanges
  }
  const occurrenceRanges = getSearchRowRanges(occurrenceMatches, -1, side, minLineY, maxLineY, ClassNames.DiffSelectionHighlight)
  return mergeRowRanges(searchRanges, occurrenceRanges)
}
