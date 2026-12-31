import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker, RendererWorker, SyntaxHighlightingWorker } from '@lvce-editor/rpc-registry'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'

// getMany answers each key through the Preferences.get handler, so the batched typography and limits reads resolve as before.
const withPreferencesGetMany = <T extends Readonly<Record<string, unknown>>>(
  commands: T,
): T & { readonly 'Preferences.getMany': (keys: readonly string[]) => Promise<unknown[]> } => {
  const get = commands['Preferences.get'] as ((key: string) => unknown) | undefined
  return {
    ...commands,
    async 'Preferences.getMany'(keys: readonly string[]): Promise<unknown[]> {
      return Promise.all(keys.map(async (key) => get?.(key)))
    },
  }
}

const getPreferences =
  (preferences: Readonly<Record<string, unknown>>) =>
  async (key: string): Promise<unknown> =>
    preferences[key]

const createLoadState = (): ReturnType<typeof createDefaultState> => ({
  ...createDefaultState(),
  height: 100,
  itemHeight: 20,
  uri: 'inline-diff:///tmp/before.txt<->/tmp/after.txt',
  width: 1200,
})

const changes = [{ leftIndex: 0, rightIndex: 0, type: 2 }]

test('loadContent shows only the binary notice when the right side contains a NUL character', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': getPreferences({}),
    }),
  )
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => (uri === 'file:///tmp/before.txt' ? 'text\nbefore' : 'text\0\0after'),
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })
  using syntaxHighlightingWorkerRpc = SyntaxHighlightingWorker.registerMockRpc({})

  const result = await loadContent(createLoadState(), undefined)

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(syntaxHighlightingWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({
    diffNotice: 'binary',
    inlineChanges: [],
  })
})

test('compute anyway keeps the binary notice instead of computing a text diff', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (): Promise<undefined> => undefined,
    }),
  )
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => (uri === 'file:///tmp/before.txt' ? '\0binary' : 'text'),
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })
  const state = {
    ...createLoadState(),
    diffNotice: 'binary' as const,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleClickAction(state, ActionName.ComputeDiffAnyway)

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({ diffNotice: 'binary', inlineChanges: [] })
})

test('loadContent keeps the text diff when no side contains a NUL character', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': getPreferences({}),
    }),
  )
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => (uri === 'file:///tmp/before.txt' ? 'same\nbefore' : 'same\nafter'),
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })
  using _syntaxHighlightingWorkerRpc = SyntaxHighlightingWorker.registerMockRpc({})

  const result = await loadContent(createLoadState(), undefined)

  expect(result).toMatchObject({ diffNotice: '', inlineChanges: changes })
})
