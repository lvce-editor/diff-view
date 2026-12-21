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

test('handleWorkspaceChange takes changed content as the saved state of a modified side without unsaved edits', async (): Promise<void> => {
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
    contentRight: 'one',
    errorLeftMessage: '',
    errorRightMessage: '',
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
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['one', 'two', ''], ['one', 'two', ''], { ignoreTrimWhitespace: false }]])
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

test('handleWorkspaceChange keeps unsaved edits of the modified side and reloads the original side', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri === 'file:///tmp/before.txt' ? 'one\r\nchanged' : 'one\nchanged on disk'
    },
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    byteOrderMarkRight: true,
    contentLeft: 'one',
    contentRight: 'one\nedited',
    errorLeftMessage: '',
    errorRightMessage: '',
    lineEndingRight: '\r\n',
    modified: true,
    savedContentRight: 'one',
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///tmp/before.txt']])
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['one', 'changed'], ['one', 'edited'], { ignoreTrimWhitespace: false }]])
  expect(result).toMatchObject({
    byteOrderMarkRight: true,
    contentLeft: 'one\nchanged',
    contentRight: 'one\nedited',
    lineEndingLeft: '\r\n',
    lineEndingNotice: '',
    lineEndingRight: '\r\n',
    modified: true,
    savedContentRight: 'one',
  })
})

test('handleWorkspaceChange keeps state with unsaved edits when the original side has not changed', async (): Promise<void> => {
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'one',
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

  expect(fileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///tmp/before.txt']])
  expect(result).toBe(state)
})

test('handleWorkspaceChange keeps the scroll position when a line is appended', async (): Promise<void> => {
  const lines = Array.from({ length: 40 }, (_, index) => `line ${index + 1}`)
  const content = lines.join('\n')
  using fileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri === 'file:///tmp/after.txt' ? `${content}\nappended` : content
    },
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    contentLeft: content,
    contentRight: content,
    deltaY: 200,
    // Inline rows come from the contents, so the mocked diff needs no changes.
    diffMode: 'inline' as const,
    errorLeftMessage: '',
    errorRightMessage: '',
    minLineY: 10,
    savedContentRight: content,
    totalLineCount: 40,
    totalLineCountLeft: 40,
    totalLineCountRight: 40,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleWorkspaceChange(state)

  expect(fileSystemRpc.invocations).toHaveLength(2)
  expect(diffWorkerRpc.invocations.length).toBeGreaterThan(0)
  expect(result.contentRight).toBe(`${content}\nappended`)
  expect(result.minLineY).toBe(10)
  expect(result.deltaY).toBe(200)
})
