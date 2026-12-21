import { expect, test } from '@jest/globals'
import { getSearchScrollBarMarkers, getSearchScrollBarMarkerTop } from '../src/parts/GetSearchScrollBarMarkers/GetSearchScrollBarMarkers.ts'

test('getSearchScrollBarMarkers returns sorted unique marker positions', (): void => {
  const matches = [
    { end: 1, row: 2000, side: 'right' as const, start: 0 },
    { end: 1, row: 0, side: 'left' as const, start: 0 },
    { end: 1, row: 0, side: 'right' as const, start: 0 },
    { end: 1, row: 1000, side: 'left' as const, start: 0 },
    { end: 1, row: 2499, side: 'left' as const, start: 0 },
  ]
  expect(getSearchScrollBarMarkers(matches, 2500)).toStrictEqual([0, 400, 800, 999])
})

test('getSearchScrollBarMarkers returns no markers without matches or rows', (): void => {
  expect(getSearchScrollBarMarkers([], 100)).toStrictEqual([])
  expect(getSearchScrollBarMarkers([{ end: 1, row: 0, side: 'left', start: 0 }], 0)).toStrictEqual([])
})

test('getSearchScrollBarMarkerTop converts a marker to a percentage', (): void => {
  expect(getSearchScrollBarMarkerTop(0)).toBe('0%')
  expect(getSearchScrollBarMarkerTop(400)).toBe('40%')
  expect(getSearchScrollBarMarkerTop(999)).toBe('99.9%')
})
