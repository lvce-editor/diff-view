import { expect, test } from '@jest/globals'
import { getContentHash } from '../src/parts/GetContentHash/GetContentHash.ts'

test('getContentHash returns the same hash for the same content', (): void => {
  expect(getContentHash('a\nb', 'a\nc')).toBe(getContentHash('a\nb', 'a\nc'))
})

test('getContentHash returns a different hash when either side changes', (): void => {
  const hash = getContentHash('a\nb', 'a\nc')
  expect(getContentHash('a\nx', 'a\nc')).not.toBe(hash)
  expect(getContentHash('a\nb', 'a\nx')).not.toBe(hash)
})

test('getContentHash distinguishes where the two sides are split', (): void => {
  expect(getContentHash('ab', 'c')).not.toBe(getContentHash('a', 'bc'))
})
