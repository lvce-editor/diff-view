import { expect, test } from '@jest/globals'
import { getEmptySideDiffChanges } from '../src/parts/GetEmptySideDiffChanges/GetEmptySideDiffChanges.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('an empty left side pairs its line with the first inserted line', (): void => {
  expect(getEmptySideDiffChanges([''], ['abc', ''])).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Deletion },
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Insertion },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
  ])
})

test('an empty right side pairs its line with the first deleted line', (): void => {
  expect(getEmptySideDiffChanges(['abc', 'def', ''], [''])).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Deletion },
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Insertion },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: 2, rightIndex: -1, type: InlineDiffChangeType.Deletion },
  ])
})
