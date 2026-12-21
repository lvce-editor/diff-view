import { expect, test } from '@jest/globals'
import { getChangedRanges } from '../src/parts/GetChangedRanges/GetChangedRanges.ts'

const combiningAcuteAccent = '\u{301}'

test('getChangedRanges returns no ranges for equal text', (): void => {
  expect(getChangedRanges('same', 'same')).toEqual([])
})

test('getChangedRanges returns the changed character', (): void => {
  expect(getChangedRanges('const value = cat', 'const value = cut')).toEqual([{ end: 16, start: 15 }])
  expect(getChangedRanges('const value = cut', 'const value = cat')).toEqual([{ end: 16, start: 15 }])
})

test('getChangedRanges returns no ranges for text that only lost characters on the other side', (): void => {
  expect(getChangedRanges('ab', 'abc')).toEqual([])
  expect(getChangedRanges('abc', 'ab')).toEqual([{ end: 3, start: 2 }])
})

test('getChangedRanges highlights a replaced emoji as a whole instead of its surrogate halves', (): void => {
  const before = 'launch: 😀 now'
  const after = 'launch: 😎 now'
  const start = 'launch: '.length
  expect(getChangedRanges(before, after)).toEqual([{ end: start + 2, start }])
  expect(getChangedRanges(after, before)).toEqual([{ end: start + 2, start }])
})

test('getChangedRanges highlights only the added combining mark', (): void => {
  expect(getChangedRanges(`Cafe${combiningAcuteAccent}`, 'Cafe')).toEqual([{ end: 5, start: 4 }])
  expect(getChangedRanges('Cafe', `Cafe${combiningAcuteAccent}`)).toEqual([])
})

test('getChangedRanges falls back to one range for large changes', (): void => {
  const before = `x${'a'.repeat(200)}y`
  const after = `x${'b'.repeat(200)}y`
  expect(getChangedRanges(before, after)).toEqual([{ end: 201, start: 1 }])
})
