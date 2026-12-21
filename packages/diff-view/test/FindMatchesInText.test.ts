import { expect, test } from '@jest/globals'
import { createSearchRegExp, findMatchesInText } from '../src/parts/FindMatchesInText/FindMatchesInText.ts'

test('createSearchRegExp returns undefined for an empty query', (): void => {
  expect(createSearchRegExp('')).toBeUndefined()
})

test('findMatchesInText finds case-insensitive, non-overlapping matches', (): void => {
  expect(findMatchesInText('Alpha alpha aaa', createSearchRegExp('a')).map((range) => range.start)).toStrictEqual([0, 4, 6, 10, 12, 13, 14])
  expect(findMatchesInText('aaaa', createSearchRegExp('aa'))).toStrictEqual([
    { end: 2, start: 0 },
    { end: 4, start: 2 },
  ])
})

test('findMatchesInText treats regular expression characters literally', (): void => {
  expect(findMatchesInText('weight * 2 and weight 2', createSearchRegExp('weight * 2'))).toStrictEqual([{ end: 10, start: 0 }])
  expect(findMatchesInText('a.b axb', createSearchRegExp('a.b'))).toStrictEqual([{ end: 3, start: 0 }])
  expect(findMatchesInText('(x) [y] {z} \\ | ^ $ +', createSearchRegExp('\\ | ^ $ +'))).toStrictEqual([{ end: 21, start: 12 }])
})

test('findMatchesInText returns no matches without text or query', (): void => {
  expect(findMatchesInText('', createSearchRegExp('a'))).toStrictEqual([])
  expect(findMatchesInText('abc', undefined)).toStrictEqual([])
})
