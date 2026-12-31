import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker, RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'

test('loadContent applies editor typography settings before laying out rows', async (): Promise<void> => {
  using rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
    'Preferences.getMany': async (keys: readonly string[]): Promise<unknown[]> => {
      const values: Record<string, unknown> = {
        'editor.fontFamily': 'serif',
        'editor.fontSize': 18,
        'editor.lineHeight': 30,
      }
      return keys.map((key) => values[key])
    },
  })
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 180,
  })
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'after-content',
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [{ leftIndex: 0, rightIndex: 0, type: 0 }],
  })

  const state = {
    ...createDefaultState(),
    height: 300,
    minimumSliderSize: 30,
    uri: 'inline-diff://data://before-content<->/tmp/after.txt',
  }

  const result = await loadContent(state, undefined)

  expect(rendererWorkerRpc.invocations).toContainEqual([
    'Preferences.getMany',
    ['editor.fontFamily', 'editor.fontSize', 'editor.letterSpacing', 'editor.lineHeight'],
  ])
  expect(textMeasurementWorkerRpc.invocations).toHaveLength(1)
  expect(result).toMatchObject({
    charWidth: 18,
    fontFamily: 'serif',
    fontSize: 18,
    itemHeight: 30,
    letterSpacing: 0,
  })
})
