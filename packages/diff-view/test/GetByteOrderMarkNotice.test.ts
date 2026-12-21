// cspell:ignore FEFF
import { expect, test } from '@jest/globals'
import { getByteOrderMarkNotice } from '../src/parts/GetByteOrderMarkNotice/GetByteOrderMarkNotice.ts'

const bom = '\u{FEFF}'

test('getByteOrderMarkNotice describes a byte order mark that was added', (): void => {
  expect(getByteOrderMarkNotice('alpha\nbeta\n', `${bom}alpha\nbeta\n`)).toBe('Only the byte order mark differs')
})

test('getByteOrderMarkNotice describes a byte order mark that was removed', (): void => {
  expect(getByteOrderMarkNotice(`${bom}alpha\nbeta\n`, 'alpha\nbeta\n')).toBe('Only the byte order mark differs')
})

test('getByteOrderMarkNotice is empty when the text also differs', (): void => {
  expect(getByteOrderMarkNotice('alpha\nbeta\n', `${bom}alpha\nbeta changed\n`)).toBe('')
})

test('getByteOrderMarkNotice is empty when both or neither side has a byte order mark', (): void => {
  expect(getByteOrderMarkNotice(`${bom}alpha`, `${bom}alpha`)).toBe('')
  expect(getByteOrderMarkNotice('alpha', 'alpha')).toBe('')
})
