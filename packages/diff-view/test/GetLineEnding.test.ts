import { expect, test } from '@jest/globals'
import { getLineEnding } from '../src/parts/GetLineEnding/GetLineEnding.ts'

test('getLineEnding returns empty string without line breaks', (): void => {
  expect(getLineEnding('single line')).toBe('')
})

test('getLineEnding detects LF, CRLF and CR', (): void => {
  expect(getLineEnding('a\nb')).toBe('LF')
  expect(getLineEnding('a\r\nb\r\n')).toBe('CRLF')
  expect(getLineEnding('a\rb')).toBe('CR')
})

test('getLineEnding reports Mixed when several line endings are used', (): void => {
  expect(getLineEnding('one\r\ntwo\nthree')).toBe('Mixed')
})
