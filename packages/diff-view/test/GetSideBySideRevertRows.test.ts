import { expect, test } from '@jest/globals'
import { getHunks } from '../src/parts/GetHunks/GetHunks.ts'
import { getSideBySideRevertRows } from '../src/parts/GetSideBySideRevertRows/GetSideBySideRevertRows.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('getSideBySideRevertRows maps display rows to hunks, sharing a row for a replacement', (): void => {
  const inlineChanges = [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
    { leftIndex: 2, rightIndex: 2, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 3, type: InlineDiffChangeType.Insertion },
  ]

  const rows = getSideBySideRevertRows(inlineChanges, getHunks(inlineChanges))

  expect([...rows]).toStrictEqual([undefined, 0, undefined, 1])
})

test('getSideBySideRevertRows reuses the rows while the diff is unchanged', (): void => {
  const changes = [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
  ]
  const hunks = getHunks(changes)
  const rows = getSideBySideRevertRows(changes, hunks)
  expect(getSideBySideRevertRows(changes, hunks)).toBe(rows)
  expect(getSideBySideRevertRows(changes, hunks, true)).not.toBe(rows)
  expect([...rows]).toStrictEqual([undefined, 0])
})

test('getSideBySideRevertRows puts a multi-row hunk on its first row only', (): void => {
  const inlineChanges = [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
    { leftIndex: -1, rightIndex: 2, type: InlineDiffChangeType.Insertion },
    { leftIndex: 1, rightIndex: 3, type: InlineDiffChangeType.None },
  ]

  expect([...getSideBySideRevertRows(inlineChanges, getHunks(inlineChanges))]).toStrictEqual([undefined, 0])
})
