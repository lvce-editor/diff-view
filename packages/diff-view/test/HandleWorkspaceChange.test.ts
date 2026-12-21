// cspell:ignore FEFF
import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWorkspaceChange } from '../src/parts/HandleWorkspaceChange/HandleWorkspaceChange.ts'

const bom = '\u{FEFF}'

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

test('handleWorkspaceChange keeps state when unchanged CRLF files are reloaded', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'one\r\ntwo\r\n',
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    errorLeftMessage: '',
    errorRightMessage: '',
    lineEndingLeft: '\r\n',
    lineEndingRight: '\r\n',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(result).toBe(state)
})

test('handleWorkspaceChange reloads when only the line endings of a file changed', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri === 'file:///tmp/after.txt' ? 'one\r\ntwo\r\n' : 'one\ntwo\n'
    },
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    errorLeftMessage: '',
    errorRightMessage: '',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(diffWorkerRpc.invocations.length).toBeGreaterThan(0)
  expect(result).toMatchObject({
    contentRight: 'one\ntwo\n',
    lineEndingLeft: '\n',
    lineEndingNotice: 'Only line endings differ (LF → CRLF)',
    lineEndingRight: '\r\n',
  })
})

test('handleWorkspaceChange keeps state when unchanged files with a byte order mark are reloaded', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => `${bom}one\ntwo\n`,
  })
  const state = {
    ...createDefaultState(),
    byteOrderMarkLeft: true,
    byteOrderMarkRight: true,
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    errorLeftMessage: '',
    errorRightMessage: '',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(result).toBe(state)
})

test('handleWorkspaceChange ignores a byte order mark added to a file and shows a notice', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri === 'file:///tmp/after.txt' ? `${bom}one\ntwo\n` : 'one\ntwo\n'
    },
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    errorLeftMessage: '',
    errorRightMessage: '',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(diffWorkerRpc.invocations).toEqual([['Diff.diffInline', ['one', 'two', ''], ['one', 'two', ''], { ignoreTrimWhitespace: false }]])
  expect(result).toMatchObject({
    byteOrderMarkLeft: false,
    byteOrderMarkRight: true,
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    inlineChanges: [],
    lineEndingNotice: 'Only the byte order mark differs',
    savedContentRight: 'one\ntwo\n',
  })
})
