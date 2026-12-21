import { expect, test } from '@jest/globals'
import { isBinaryContent } from '../src/parts/IsBinaryContent/IsBinaryContent.ts'

test('isBinaryContent detects a NUL character near the start of the content', (): void => {
  expect(isBinaryContent('\0')).toBe(true)
  expect(isBinaryContent('PNG\0\0\0\rHDR')).toBe(true)
  expect(isBinaryContent(`${'a'.repeat(7999)}\0`)).toBe(true)
})

test('isBinaryContent ignores text and NUL characters after the first 8000 characters', (): void => {
  expect(isBinaryContent('')).toBe(false)
  expect(isBinaryContent('plain text\nwith lines')).toBe(false)
  expect(isBinaryContent(`${'a'.repeat(8000)}\0`)).toBe(false)
})
