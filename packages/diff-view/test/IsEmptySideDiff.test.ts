import { expect, test } from '@jest/globals'
import { isEmptySideDiff } from '../src/parts/IsEmptySideDiff/IsEmptySideDiff.ts'

test('an empty left side compared with content is an empty side diff', (): void => {
  expect(isEmptySideDiff([''], ['abc', ''])).toBe(true)
})

test('an empty right side compared with content is an empty side diff', (): void => {
  expect(isEmptySideDiff(['abc', ''], [''])).toBe(true)
})

test('an empty side compared with a file that has only a newline is an empty side diff', (): void => {
  expect(isEmptySideDiff([''], ['', ''])).toBe(true)
})

test('two empty sides are not an empty side diff', (): void => {
  expect(isEmptySideDiff([''], [''])).toBe(false)
})

test('two non-empty sides are not an empty side diff', (): void => {
  expect(isEmptySideDiff(['a', ''], ['b', ''])).toBe(false)
})
