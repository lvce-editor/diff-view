import { expect, test } from '@jest/globals'
import { getLines } from '../src/parts/GetLines/GetLines.ts'

test('getLines returns one empty line for empty content', (): void => {
  expect(getLines('')).toStrictEqual([''])
})

test('getLines splits LF content', (): void => {
  expect(getLines('a\nb\n')).toStrictEqual(['a', 'b', ''])
})

test('getLines splits CRLF content without keeping a trailing \\r', (): void => {
  expect(getLines('a\r\nb\r\n')).toStrictEqual(['a', 'b', ''])
})

test('getLines splits content with lone CR line breaks', (): void => {
  expect(getLines('a\rb\rc')).toStrictEqual(['a', 'b', 'c'])
})

test('getLines splits mixed line endings', (): void => {
  expect(getLines('a\r\nb\nc\rd')).toStrictEqual(['a', 'b', 'c', 'd'])
})

test('getLines returns the same lines for the same content and keeps the last results', (): void => {
  const content = 'cached a\ncached b'
  const lines = getLines(content)
  expect(getLines(content)).toBe(lines)
  for (let index = 0; index < 5; index++) {
    expect(getLines(`other ${index}`)).toStrictEqual([`other ${index}`])
  }
  expect(getLines(content)).not.toBe(lines)
  expect(getLines(content)).toStrictEqual(['cached a', 'cached b'])
})
