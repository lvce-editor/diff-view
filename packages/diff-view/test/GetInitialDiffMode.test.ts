import { expect, test } from '@jest/globals'
import { getInitialDiffMode, getResponsiveDiffMode, inlineDiffModeBreakpoint } from '../src/parts/GetInitialDiffMode/GetInitialDiffMode.ts'

test('inline diff mode breakpoint matches vscode', (): void => {
  expect(inlineDiffModeBreakpoint).toBe(900)
})

test.each([
  [1600, 'side-by-side'],
  [900, 'side-by-side'],
  [899, 'inline'],
  [470, 'inline'],
] as const)('getInitialDiffMode for a diff uri at width %i returns %s', (width, expected): void => {
  expect(getInitialDiffMode('diff://a<->b', width, 'side-by-side')).toBe(expected)
})

test('getInitialDiffMode keeps the mode when the width is unknown', (): void => {
  expect(getInitialDiffMode('diff://a<->b', 0, 'side-by-side')).toBe('side-by-side')
})

test('getInitialDiffMode keeps an inline mode for a wide editor', (): void => {
  expect(getInitialDiffMode('diff://a<->b', 1600, 'inline')).toBe('inline')
})

test('getInitialDiffMode keeps the mode for inline diff uris', (): void => {
  expect(getInitialDiffMode('inline-diff://a<->b', 1600, 'side-by-side')).toBe('side-by-side')
})

test('getInitialDiffMode keeps the mode for other uris', (): void => {
  expect(getInitialDiffMode('/tmp/file.txt', 400, 'side-by-side')).toBe('side-by-side')
})

test.each([
  [1600, 'side-by-side'],
  [900, 'side-by-side'],
  [899, 'inline'],
  [470, 'inline'],
] as const)('getResponsiveDiffMode for a diff uri at width %i returns %s', (width, expected): void => {
  expect(getResponsiveDiffMode('diff://a<->b', width, 'inline')).toBe(expected)
})

test('getResponsiveDiffMode keeps the mode when the width is unknown', (): void => {
  expect(getResponsiveDiffMode('diff://a<->b', 0, 'inline')).toBe('inline')
})

test('getResponsiveDiffMode keeps the mode for other uris', (): void => {
  expect(getResponsiveDiffMode('/tmp/file.txt', 400, 'side-by-side')).toBe('side-by-side')
})
