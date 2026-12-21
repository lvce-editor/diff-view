import { expect, test } from '@jest/globals'
import { getMenuIds } from '../src/parts/GetMenuIds/GetMenuIds.ts'

test('getMenuIds', (): void => {
  expect(getMenuIds()).toStrictEqual([321_678, 321_679])
})
