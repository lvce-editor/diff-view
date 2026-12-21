import { expect, test } from '@jest/globals'
import { getSavedDeltaX } from '../src/parts/GetSavedDeltaX/GetSavedDeltaX.ts'

test('getSavedDeltaX restores both offsets', (): void => {
  expect(getSavedDeltaX({ deltaXLeft: 10, deltaXRight: 20 })).toStrictEqual({ deltaXLeft: 10, deltaXRight: 20 })
})

test('getSavedDeltaX ignores missing or invalid values', (): void => {
  expect(getSavedDeltaX(undefined)).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0 })
  expect(getSavedDeltaX({ deltaXLeft: -5, deltaXRight: 'x' })).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0 })
  expect(getSavedDeltaX({ deltaXLeft: NaN })).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0 })
})
