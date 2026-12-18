import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWorkspaceChange } from '../src/parts/HandleWorkspaceChange/HandleWorkspaceChange.ts'

test('handleWorkspaceChange returns state unchanged when content has not changed', async (): Promise<void> => {
  FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/before.txt' || uri === 'file:///tmp/after.txt') {
        return 'same content'
      }
      throw new Error(`unexpected uri: ${uri}`)
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'same content',
    contentRight: 'same content',
    errorLeftMessage: '',
    errorRightMessage: '',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(result).toBe(state)
})

test('handleWorkspaceChange takes changed content as the saved state of the modified side', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri === 'file:///tmp/after.txt' ? 'one\r\ntwo' : 'one'
    },
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'one',
    contentRight: 'one\nedited',
    errorLeftMessage: '',
    errorRightMessage: '',
    modified: true,
    savedContentRight: 'one',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(diffWorkerRpc.invocations.length).toBeGreaterThan(0)
  expect(result).toMatchObject({
    contentRight: 'one\ntwo',
    lineEndingRight: '\r\n',
    modified: false,
    savedContentRight: 'one\ntwo',
  })
})
