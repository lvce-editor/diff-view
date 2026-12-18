import { expect, test } from '@jest/globals'
import { getLineEndingNotice } from '../src/parts/GetLineEndingNotice/GetLineEndingNotice.ts'

test('getLineEndingNotice describes LF to CRLF when only line endings differ', (): void => {
  expect(getLineEndingNotice('alpha\nbeta\n', 'alpha\r\nbeta\r\n')).toBe('Only line endings differ (LF → CRLF)')
})

test('getLineEndingNotice describes CRLF to LF when only line endings differ', (): void => {
  expect(getLineEndingNotice('alpha\r\nbeta\r\n', 'alpha\nbeta\n')).toBe('Only line endings differ (CRLF → LF)')
})

test('getLineEndingNotice is empty when the text also differs', (): void => {
  expect(getLineEndingNotice('alpha\nbeta\n', 'alpha\r\nbeta changed\r\n')).toBe('')
})

test('getLineEndingNotice is empty for identical content', (): void => {
  expect(getLineEndingNotice('alpha\r\nbeta', 'alpha\r\nbeta')).toBe('')
  expect(getLineEndingNotice('alpha\nbeta', 'alpha\nbeta')).toBe('')
})

test('getLineEndingNotice is empty when both sides are Mixed', (): void => {
  expect(getLineEndingNotice('a\r\nb\nc', 'a\nb\r\nc')).toBe('')
})
