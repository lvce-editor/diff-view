import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { stageBlock, stageSelectedRanges } from '../src/parts/StageBlock/StageBlock.ts'

// Left: a / b / c / d. Right: a / B / c / d / e.
// Hunk 0 replaces line 1, hunk 1 inserts line 4.
const twoHunkState = (cursorRowIndex: number): DiffViewState => ({
  ...createDefaultState(),
  contentLeft: 'a\nb\nc\nd',
  contentRight: 'a\nB\nc\nd\ne',
  errorLeftMessage: '',
  errorRightMessage: '',
  inlineChanges: [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
    { leftIndex: 2, rightIndex: 2, type: InlineDiffChangeType.None },
    { leftIndex: 3, rightIndex: 3, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 4, type: InlineDiffChangeType.Insertion },
  ],
  renderModeLeft: 'text' as const,
  renderModeRight: 'text' as const,
  rightEditor: {
    cursorColumnIndex: 0,
    cursorRowIndex,
  },
  uriRight: '/workspace/file.txt',
})

// Left: a / b / c. Right: a / c. Hunk 0 deletes line 1.
const deletionState: DiffViewState = {
  ...createDefaultState(),
  contentLeft: 'a\nb\nc',
  contentRight: 'a\nc',
  errorLeftMessage: '',
  errorRightMessage: '',
  inlineChanges: [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: 1, rightIndex: -1, type: InlineDiffChangeType.Deletion },
    { leftIndex: 2, rightIndex: 1, type: InlineDiffChangeType.None },
  ],
  renderModeLeft: 'text' as const,
  renderModeRight: 'text' as const,
  uriRight: '/workspace/file.txt',
}

const commandMap = {
  'Extensions.executeCommand'(): void {},
}

test('stageBlock passes the modified-side range of the hunk to the source control provider', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = twoHunkState(0)

  const result = await stageBlock(state, 1)

  expect(mockRpc.invocations).toStrictEqual([['Extensions.executeCommand', 'git.stageRanges', '/workspace/file.txt', [{ end: 5, start: 4 }]]])
  expect(result).toBe(state)
})

test('stageBlock passes an empty range at the following line for a pure deletion', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)

  await stageBlock(deletionState, 0)

  expect(mockRpc.invocations).toStrictEqual([['Extensions.executeCommand', 'git.stageRanges', '/workspace/file.txt', [{ end: 1, start: 1 }]]])
})

test('stageBlock does nothing for an unknown hunk index', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = twoHunkState(0)

  const result = await stageBlock(state, 5)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})

test('stageBlock does nothing after the modified side was edited in the diff view', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = { ...twoHunkState(0), inputSource: InputSource.User }

  await stageBlock(state, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('stageBlock does nothing without a modified file', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = { ...twoHunkState(0), uriRight: '' }

  await stageBlock(state, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('stageBlock does nothing when the modified side is the staged version', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = { ...twoHunkState(0), uriRight: 'scm://?provider=git&group=index&ref=INDEX&file=file.txt' }

  await stageBlock(state, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('stageBlock does nothing when the modified side is not text', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = { ...twoHunkState(0), renderModeRight: 'image' as const }

  await stageBlock(state, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('stageSelectedRanges stages only the hunk at the cursor row', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)

  await stageSelectedRanges(twoHunkState(1))

  expect(mockRpc.invocations).toStrictEqual([['Extensions.executeCommand', 'git.stageRanges', '/workspace/file.txt', [{ end: 2, start: 1 }]]])
})

test('stageSelectedRanges does nothing when the cursor row is unchanged', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(commandMap)
  const state = twoHunkState(2)

  const result = await stageSelectedRanges(state)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})
