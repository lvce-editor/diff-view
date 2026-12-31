import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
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

test('loadContent reads diffEditor.renderIndicators and the word wrap preferences into state', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (key: string): Promise<unknown> => {
        const values: Record<string, unknown> = {
          'diffEditor.renderIndicators': false,
          'diffEditor.wordWrap': 'on',
        }
        return values[key]
      },
    }),
  )
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'after-content',
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [{ leftIndex: 0, rightIndex: 0, type: 0 }],
  })

  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'diff://data://before-content<->/tmp/after.txt',
    width: 1600,
  }

  const { renderIndicators, wordWrap } = await loadContent(state, undefined)

  expect(renderIndicators).toBe(false)
  expect(wordWrap).toBe(true)
})

test('createDefaultState shows indicators and does not wrap by default', (): void => {
  const { renderIndicators, wordWrap } = createDefaultState()
  expect(renderIndicators).toBe(true)
  expect(wordWrap).toBe(false)
})
