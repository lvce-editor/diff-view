import { expect, test } from '@jest/globals'
import { getSearchMatchIndex } from '../src/parts/GetSearchMatchIndex/GetSearchMatchIndex.ts'

test('getSearchMatchIndex clamps a stale index', (): void => {
  expect(getSearchMatchIndex(0, 0)).toBe(-1)
  expect(getSearchMatchIndex(5, 3)).toBe(2)
  expect(getSearchMatchIndex(-1, 3)).toBe(0)
  expect(getSearchMatchIndex(1, 3)).toBe(1)
})
