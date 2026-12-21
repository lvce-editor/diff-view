import { expect, test } from '@jest/globals'
import { getHunks } from '../src/parts/GetHunks/GetHunks.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('getHunks returns no hunks when nothing changed', (): void => {
  expect(
    getHunks([
      { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
      { leftIndex: 1, rightIndex: 1, type: InlineDiffChangeType.None },
    ]),
  ).toStrictEqual([])
})

test('getHunks describes an inserted block in the middle', (): void => {
  const hunks = getHunks([
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
    { leftIndex: 1, rightIndex: 2, type: InlineDiffChangeType.None },
  ])
  expect(hunks).toStrictEqual([{ changeEnd: 2, changeStart: 1, leftEnd: 1, leftStart: 1, rightEnd: 2, rightStart: 1 }])
})

test('getHunks describes a deleted block on the first line', (): void => {
  const hunks = getHunks([
    { leftIndex: 0, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: 1, rightIndex: 0, type: InlineDiffChangeType.None },
  ])
  expect(hunks).toStrictEqual([{ changeEnd: 1, changeStart: 0, leftEnd: 1, leftStart: 0, rightEnd: 0, rightStart: 0 }])
})

test('getHunks describes a replaced block on the last line', (): void => {
  const hunks = getHunks([
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
  ])
  expect(hunks).toStrictEqual([{ changeEnd: 3, changeStart: 1, leftEnd: 2, leftStart: 1, rightEnd: 2, rightStart: 1 }])
})

test('getHunks keeps separate hunks separated by unchanged lines', (): void => {
  const hunks = getHunks([
    { leftIndex: -1, rightIndex: 0, type: InlineDiffChangeType.Insertion },
    { leftIndex: 0, rightIndex: 1, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: 2, rightIndex: 2, type: InlineDiffChangeType.None },
  ])
  expect(hunks).toStrictEqual([
    { changeEnd: 1, changeStart: 0, leftEnd: 0, leftStart: 0, rightEnd: 1, rightStart: 0 },
    { changeEnd: 3, changeStart: 2, leftEnd: 2, leftStart: 1, rightEnd: 2, rightStart: 2 },
  ])
})

test('getHunks handles an empty modified file that loses its only line', (): void => {
  const hunks = getHunks([
    { leftIndex: -1, rightIndex: 0, type: InlineDiffChangeType.Insertion },
    { leftIndex: 0, rightIndex: -1, type: InlineDiffChangeType.Deletion },
  ])
  expect(hunks).toStrictEqual([{ changeEnd: 2, changeStart: 0, leftEnd: 1, leftStart: 0, rightEnd: 1, rightStart: 0 }])
})

test('getHunks returns the same hunks for the same changes', (): void => {
  const changes = [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
  ]
  expect(getHunks(changes)).toBe(getHunks(changes))
  expect(getHunks([...changes])).toStrictEqual(getHunks(changes))
})
