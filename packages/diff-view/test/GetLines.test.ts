import { expect, test } from '@jest/globals'
import { getLines } from '../src/parts/GetLines/GetLines.ts'

test('getLines returns one empty line for empty content', (): void => {
  expect(getLines('')).toEqual([''])
})

test('getLines splits LF content', (): void => {
  expect(getLines('a\nb\n')).toEqual(['a', 'b', ''])
})

test('getLines splits CRLF content without keeping a trailing \\r', (): void => {
  expect(getLines('a\r\nb\r\n')).toEqual(['a', 'b', ''])
})

test('getLines splits content with lone CR line breaks', (): void => {
  expect(getLines('a\rb\rc')).toEqual(['a', 'b', 'c'])
})

test('getLines splits mixed line endings', (): void => {
  expect(getLines('a\r\nb\nc\rd')).toEqual(['a', 'b', 'c', 'd'])
})
