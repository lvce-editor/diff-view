import { expect, test } from '@jest/globals'
import { getMinLineY } from '../src/parts/GetMinLineY/GetMinLineY.ts'

test('getMinLineY returns zero for missing saved state', (): void => {
  expect(getMinLineY(undefined)).toBe(0)
})

test('getMinLineY returns saved minLineY value', (): void => {
  expect(getMinLineY({ minLineY: 3 })).toBe(3)
})

test('getMinLineY ignores invalid minLineY values', (): void => {
  expect(getMinLineY({ minLineY: '3' })).toBe(0)
})

test('getMinLineY converts a saved deltaY into a row using itemHeight', (): void => {
  expect(getMinLineY({ deltaY: 200 }, 20)).toBe(10)
})

test('getMinLineY prefers a saved minLineY over deltaY', (): void => {
  expect(getMinLineY({ deltaY: 200, minLineY: 3 }, 20)).toBe(3)
})

test('getMinLineY ignores invalid deltaY values', (): void => {
  expect(getMinLineY({ deltaY: '200' }, 20)).toBe(0)
})
