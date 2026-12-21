import { expect, test } from '@jest/globals'
import { getVisibleRows } from '../src/parts/GetVisibleRows/GetVisibleRows.ts'

test('getVisibleRows returns only the requested window', (): void => {
  const result = getVisibleRows('line-1\nline-2\nline-3\nline-4', 4, 1, 3)

  expect(result).toStrictEqual(['line-2', 'line-3'])
})

test('getVisibleRows pads short sides to keep both panes aligned', (): void => {
  const result = getVisibleRows('line-1', 4, 1, 3)

  expect(result).toStrictEqual(['', ''])
})

test('getVisibleRows does not keep a trailing \\r on CRLF rows', (): void => {
  const result = getVisibleRows('line-1\r\nline-2\r\nline-3', 3, 0, 3)

  expect(result).toStrictEqual(['line-1', 'line-2', 'line-3'])
})
