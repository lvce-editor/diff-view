import { expect, test } from '@jest/globals'
import { getWordRangeAt } from '../src/parts/GetWordRangeAt/GetWordRangeAt.ts'

test('getWordRangeAt returns the identifier containing the column', (): void => {
  expect(getWordRangeAt('foo bar', 1)).toStrictEqual({ end: 3, start: 0 })
  expect(getWordRangeAt('foo bar', 5)).toStrictEqual({ end: 7, start: 4 })
})

test('getWordRangeAt selects the word that ends at the column', (): void => {
  expect(getWordRangeAt('foo bar', 3)).toStrictEqual({ end: 3, start: 0 })
})

test('getWordRangeAt counts $ and _ as identifier characters', (): void => {
  expect(getWordRangeAt('$a_1 + x', 2)).toStrictEqual({ end: 4, start: 0 })
})

test('getWordRangeAt returns undefined between two non-identifier characters', (): void => {
  expect(getWordRangeAt('foo  bar', 4)).toBeUndefined()
})

test('getWordRangeAt returns undefined for empty text and out-of-range columns', (): void => {
  expect(getWordRangeAt('', 0)).toBeUndefined()
  expect(getWordRangeAt('foo', 10)).toBeUndefined()
})
