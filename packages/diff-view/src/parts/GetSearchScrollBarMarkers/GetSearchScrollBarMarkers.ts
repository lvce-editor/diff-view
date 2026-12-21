import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'

// Marker positions are in tenths of a percent of the scroll bar height.
// Rounding merges nearby matches so large result sets stay cheap to render.
const MarkerResolution = 1000

export const getSearchScrollBarMarkers = (matches: readonly SearchMatch[], totalLineCount: number): readonly number[] => {
  if (matches.length === 0 || totalLineCount <= 0) {
    return []
  }
  const markers = new Set<number>()
  for (const match of matches) {
    const position = Math.floor((match.row / totalLineCount) * MarkerResolution)
    markers.add(Math.min(Math.max(position, 0), MarkerResolution - 1))
  }
  return [...markers].toSorted((a, b) => a - b)
}

export const getSearchScrollBarMarkerTop = (marker: number): string => {
  return `${Number(((marker / MarkerResolution) * 100).toFixed(1))}%`
}
