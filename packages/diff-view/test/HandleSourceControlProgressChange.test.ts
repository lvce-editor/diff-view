import { expect, test } from '@jest/globals'
import { DiffWorker, ExtensionManagementWorker, FileSystemWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSourceControlProgressChange } from '../src/parts/HandleSourceControlProgressChange/HandleSourceControlProgressChange.ts'

test('handleSourceControlProgressChange keeps diffs of files that are not source control versions', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'changed',
  })
  const state = {
    ...createDefaultState(),
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleSourceControlProgressChange(state)

  expect(fileSystemRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})

test('handleSourceControlProgressChange reloads the staged version of a file after it was staged', async (): Promise<void> => {
  using extensionManagementWorkerRpc = ExtensionManagementWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => 'one\nstaged',
  })
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'one\nstaged',
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'one',
    contentRight: 'one\nstaged',
    errorLeftMessage: '',
    errorRightMessage: '',
    savedContentRight: 'one\nstaged',
    uriLeft: 'scm://?provider=git&group=working-tree&ref=INDEX&file=a.ts',
    uriRight: '/repo/a.ts',
  }

  const result = await handleSourceControlProgressChange(state)

  expect(extensionManagementWorkerRpc.invocations).toContainEqual(['ExtensionHostSourceControl.getFileBefore', 'git', 'a.ts', 'INDEX'])
  expect(fileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///repo/a.ts']])
  expect(diffWorkerRpc.invocations.length).toBeGreaterThan(0)
  expect(result).toMatchObject({
    contentLeft: 'one\nstaged',
    contentRight: 'one\nstaged',
  })
})
