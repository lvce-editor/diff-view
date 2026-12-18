import { expect, test } from '@jest/globals'
import { getSaveLineEnding } from '../src/parts/GetSaveLineEnding/GetSaveLineEnding.ts'

test('getSaveLineEnding uses LF for content without line breaks', (): void => {
  expect(getSaveLineEnding('alpha')).toBe('\n')
})

test('getSaveLineEnding keeps LF', (): void => {
  expect(getSaveLineEnding('a\nb\n')).toBe('\n')
})

test('getSaveLineEnding keeps CRLF', (): void => {
  expect(getSaveLineEnding('a\r\nb\r\n')).toBe('\r\n')
})

test('getSaveLineEnding keeps CR', (): void => {
  expect(getSaveLineEnding('a\rb\r')).toBe('\r')
})

test('getSaveLineEnding uses the most common line break for mixed content', (): void => {
  expect(getSaveLineEnding('a\r\nb\r\nc\nd')).toBe('\r\n')
  expect(getSaveLineEnding('a\r\nb\nc\nd')).toBe('\n')
})
