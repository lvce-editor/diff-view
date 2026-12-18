import { expect, test } from '@jest/globals'
import { hasSavedScrollPosition } from '../src/parts/HasSavedScrollPosition/HasSavedScrollPosition.ts'

test('hasSavedScrollPosition returns false for missing saved state', (): void => {
  expect(hasSavedScrollPosition(undefined)).toBe(false)
})

test('hasSavedScrollPosition returns true for a saved top-of-file position', (): void => {
  expect(hasSavedScrollPosition({ minLineY: 0 })).toBe(true)
})

test('hasSavedScrollPosition returns true for a saved deltaY', (): void => {
  expect(hasSavedScrollPosition({ deltaY: 40 })).toBe(true)
})

test('hasSavedScrollPosition returns false when no numeric position is saved', (): void => {
  expect(hasSavedScrollPosition({ inputValue: 'abc' })).toBe(false)
})
