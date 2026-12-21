// cspell:ignore FEFF
import { expect, test } from '@jest/globals'
import { hasByteOrderMark, restoreByteOrderMark, stripByteOrderMark } from '../src/parts/ByteOrderMark/ByteOrderMark.ts'

const bom = '\u{FEFF}'

test('hasByteOrderMark detects a leading byte order mark only', (): void => {
  expect(hasByteOrderMark(`${bom}alpha`)).toBe(true)
  expect(hasByteOrderMark('alpha')).toBe(false)
  expect(hasByteOrderMark(`alpha${bom}`)).toBe(false)
  expect(hasByteOrderMark('')).toBe(false)
})

test('stripByteOrderMark removes only the leading byte order mark', (): void => {
  expect(stripByteOrderMark(`${bom}alpha\nbeta`)).toBe('alpha\nbeta')
  expect(stripByteOrderMark(`${bom}${bom}alpha`)).toBe(`${bom}alpha`)
  expect(stripByteOrderMark(`alpha${bom}`)).toBe(`alpha${bom}`)
})

test('restoreByteOrderMark prepends the byte order mark when requested', (): void => {
  expect(restoreByteOrderMark('alpha', true)).toBe(`${bom}alpha`)
  expect(restoreByteOrderMark('alpha', false)).toBe('alpha')
})
