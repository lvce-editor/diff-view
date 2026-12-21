import { expect, test } from '@jest/globals'
import { getEditedLineRange } from '../src/parts/GetEditedLineRange/GetEditedLineRange.ts'

test('getEditedLineRange finds a line edited in place', (): void => {
  expect(getEditedLineRange(['a', 'b', 'c'], ['a', 'bx', 'c'])).toStrictEqual({ newCount: 1, oldCount: 1, start: 1 })
})

test('getEditedLineRange finds a split line', (): void => {
  expect(getEditedLineRange(['a', 'bc', 'd'], ['a', 'b', 'c', 'd'])).toStrictEqual({ newCount: 2, oldCount: 1, start: 1 })
})

test('getEditedLineRange finds joined lines', (): void => {
  expect(getEditedLineRange(['a', 'b', 'c', 'd'], ['a', 'bc', 'd'])).toStrictEqual({ newCount: 1, oldCount: 2, start: 1 })
})

test('getEditedLineRange does not count a repeated line twice', (): void => {
  expect(getEditedLineRange(['x', 'x'], ['x', 'x', 'x'])).toStrictEqual({ newCount: 1, oldCount: 0, start: 2 })
})

test('getEditedLineRange returns an empty range for equal lines', (): void => {
  expect(getEditedLineRange(['a', 'b'], ['a', 'b'])).toStrictEqual({ newCount: 0, oldCount: 0, start: 2 })
})
