import { expect, test } from '@jest/globals'
import { restoreLineEndings } from '../src/parts/RestoreLineEndings/RestoreLineEndings.ts'

test('restoreLineEndings keeps LF content', (): void => {
  expect(restoreLineEndings('a\nb\n', '\n')).toBe('a\nb\n')
})

test('restoreLineEndings converts LF to CRLF', (): void => {
  expect(restoreLineEndings('a\nb\n', '\r\n')).toBe('a\r\nb\r\n')
})

test('restoreLineEndings converts LF to CR', (): void => {
  expect(restoreLineEndings('a\nb', '\r')).toBe('a\rb')
})
