import { expect, test } from '@jest/globals'
import { getLongestLineColumnCount } from '../src/parts/GetLongestLineWidth/GetLongestLineWidth.ts'

test('getLongestLineColumnCount returns 0 for empty content', (): void => {
  expect(getLongestLineColumnCount('')).toBe(0)
})

test('getLongestLineColumnCount returns the longest line length', (): void => {
  expect(getLongestLineColumnCount('ab\nabcdef\nabc')).toBe(6)
})

test('getLongestLineColumnCount counts the last line', (): void => {
  expect(getLongestLineColumnCount('ab\nabcdefgh')).toBe(8)
})

test('getLongestLineColumnCount expands tabs to the next tab stop', (): void => {
  expect(getLongestLineColumnCount('\tx')).toBe(9)
  expect(getLongestLineColumnCount('abc\tx')).toBe(9)
})

test('getLongestLineColumnCount ignores carriage returns', (): void => {
  expect(getLongestLineColumnCount('abc\r\nab\r\n')).toBe(3)
})

test('getLongestLineColumnCount returns the cached result for repeated content', (): void => {
  const content = 'x'.repeat(50)
  expect(getLongestLineColumnCount(content)).toBe(50)
  expect(getLongestLineColumnCount(content)).toBe(50)
  for (let index = 0; index < 5; index++) {
    expect(getLongestLineColumnCount('y'.repeat(index))).toBe(index)
  }
  expect(getLongestLineColumnCount(content)).toBe(50)
})

test('getLongestLineColumnCount counts a shorter line with tabs that is wider than the longest line', (): void => {
  expect(getLongestLineColumnCount('abcdefghij\n\t\tx')).toBe(17)
})
