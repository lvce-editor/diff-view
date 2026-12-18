import { expect, test } from '@jest/globals'
import { normalizeLineEndings } from '../src/parts/NormalizeLineEndings/NormalizeLineEndings.ts'

test('normalizeLineEndings maps CRLF, CR and LF to LF', (): void => {
  expect(normalizeLineEndings('a\r\nb\rc\nd')).toBe('a\nb\nc\nd')
})

test('normalizeLineEndings keeps content without line breaks', (): void => {
  expect(normalizeLineEndings('plain')).toBe('plain')
})
