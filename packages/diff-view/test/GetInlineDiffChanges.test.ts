import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import { getInlineDiffChanges } from '../src/parts/GetInlineDiffChanges/GetInlineDiffChanges.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('an empty side is marked as changed instead of being matched with the empty last line of the other side', async () => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => {
      throw new Error('not expected')
    },
  })
  expect(await getInlineDiffChanges([''], ['abc', ''])).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Deletion },
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.Insertion },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
  ])
  expect(mockRpc.invocations).toHaveLength(0)
})

test('other contents are compared by the diff worker without trimming whitespace', async () => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => [{ leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None }],
  })
  expect(await getInlineDiffChanges(['a'], ['a'])).toStrictEqual([{ leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None }])
  expect(mockRpc.invocations).toStrictEqual([['Diff.diffInline', ['a'], ['a'], { ignoreTrimWhitespace: false }]])
})

test('two empty sides are compared by the diff worker', async () => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => [{ leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None }],
  })
  expect(await getInlineDiffChanges([''], [''])).toStrictEqual([{ leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None }])
  expect(mockRpc.invocations).toHaveLength(1)
})
