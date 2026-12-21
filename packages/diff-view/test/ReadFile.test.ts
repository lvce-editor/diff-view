import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker, FileSystemWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { readFile } from '../src/parts/ReadFile/ReadFile.ts'

test('readFile returns empty content for untitled uri', async (): Promise<void> => {
  const result = await readFile('untitled://Untitled-1')

  expect(result).toBe('')
})

test('readFile returns inline content for data uri', async (): Promise<void> => {
  const result = await readFile('data://before-content')

  expect(result).toBe('before-content')
})

test('readFile reads file content through file system worker', async (): Promise<void> => {
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri !== 'file:///tmp/after.txt') {
        throw new Error(`unexpected params: ${uri}`)
      }
      return 'after-content'
    },
  })

  const result = await readFile('/tmp/after.txt')

  expect(result).toBe('after-content')
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///tmp/after.txt']])
})

test('readFile reads memfs content through the renderer file system', async (): Promise<void> => {
  const rendererWorkerRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri !== 'memfs:///workspace/file.txt') {
        throw new Error(`unexpected params: ${uri}`)
      }
      return 'memfs-content'
    },
  })

  const result = await readFile('memfs:///workspace/file.txt')

  expect(result).toBe('memfs-content')
  expect(rendererWorkerRpc.invocations).toStrictEqual([['FileSystem.readFile', 'memfs:///workspace/file.txt']])
})

test('readFile reads fetch content through renderer file system', async (): Promise<void> => {
  const rendererWorkerRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri !== 'fetch:///playground/package-lock.json') {
        throw new Error(`unexpected params: ${uri}`)
      }
      return 'fetch-content'
    },
  })

  const result = await readFile('fetch:///playground/package-lock.json')

  expect(result).toBe('fetch-content')
  expect(rendererWorkerRpc.invocations).toStrictEqual([['FileSystem.readFile', 'fetch:///playground/package-lock.json']])
})

test('readFile reads extension protocols through extension management worker', async (): Promise<void> => {
  const extensionManagementWorkerRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeFileSystemProviderReadFile': async (protocol: string, uri: string): Promise<unknown> => {
      if (protocol !== 'git-file-before' || uri !== 'git-file-before://file:///workspace/src/file.ts') {
        throw new Error(`unexpected params: ${protocol} ${uri}`)
      }
      return { found: true, result: 'git-content' }
    },
  })

  const result = await readFile('git-file-before://file:///workspace/src/file.ts')

  expect(result).toBe('git-content')
  expect(extensionManagementWorkerRpc.invocations).toStrictEqual([
    ['Extensions.executeFileSystemProviderReadFile', 'git-file-before', 'git-file-before://file:///workspace/src/file.ts'],
  ])
})

test('readFile decodes Blob content from extension file system providers', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeFileSystemProviderReadFile': async (): Promise<unknown> => ({
      found: true,
      result: new Blob(['before 😀\nafter']),
    }),
  })

  await expect(readFile('remote-ssh:///workspace/file.txt')).resolves.toBe('before 😀\nafter')
})

test('readFile returns empty content from an empty Blob extension provider', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeFileSystemProviderReadFile': async (): Promise<unknown> => ({
      found: true,
      result: new Blob([]),
    }),
  })

  await expect(readFile('remote-ssh:///workspace/empty.txt')).resolves.toBe('')
})

test('readFile rejects invalid extension file system provider results', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeFileSystemProviderReadFile': async (): Promise<unknown> => ({ found: true, result: { content: 'not text' } }),
  })

  await expect(readFile('remote-ssh:///workspace/file.txt')).rejects.toThrow('expected file system provider remote-ssh to return a string or Blob')
})

test('readFile rejects when no isolated extension provides the protocol', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeFileSystemProviderReadFile': async (): Promise<unknown> => ({ found: false }),
  })

  await expect(readFile('missing:///workspace/file.txt')).rejects.toThrow('no file system provider found for missing')
})

test('readFile reads the HEAD version of a source control uri from its provider', async (): Promise<void> => {
  const extensionManagementWorkerRpc = ExtensionManagementWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (providerId: string, file: string): Promise<string> => {
      if (providerId !== 'git' || file !== 'src/my file.ts') {
        throw new Error(`unexpected params: ${providerId} ${file}`)
      }
      return 'head content\n'
    },
  })

  const result = await readFile('scm://?provider=git&group=working-tree&ref=HEAD&file=src%2Fmy+file.ts')

  expect(result).toBe('head content\n')
  expect(extensionManagementWorkerRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'src/my file.ts', 'HEAD']])
})

test('readFile reads the staged version of a source control uri from its provider', async (): Promise<void> => {
  const extensionManagementWorkerRpc = ExtensionManagementWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (providerId: string, file: string, ref: string): Promise<string> => {
      return ref === 'INDEX' ? 'index content\n' : 'head content\n'
    },
  })

  const result = await readFile('scm://?provider=git&group=index&ref=INDEX&file=src%2Fa.ts')

  expect(result).toBe('index content\n')
  expect(extensionManagementWorkerRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'src/a.ts', 'INDEX']])
})

test('readFile rejects source control versions other than HEAD and INDEX', async (): Promise<void> => {
  await expect(readFile('scm://?provider=git&ref=index&file=src%2Fa.ts')).rejects.toThrow('unsupported source control version: index')
  await expect(readFile('scm://?provider=git&ref=main&file=src%2Fa.ts')).rejects.toThrow('unsupported source control version: main')
})

test('readFile rejects source control uris without a provider or file', async (): Promise<void> => {
  await expect(readFile('scm://?ref=HEAD&file=src%2Fa.ts')).rejects.toThrow('invalid source control uri: scm://?ref=HEAD&file=src%2Fa.ts')
  await expect(readFile('scm://?provider=git&ref=HEAD')).rejects.toThrow('invalid source control uri: scm://?provider=git&ref=HEAD')
})

test('readFile rejects invalid source control provider results', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<unknown> => undefined,
  })

  await expect(readFile('scm://?provider=git&ref=HEAD&file=a.ts')).rejects.toThrow('expected source control provider git to return a string')
})
