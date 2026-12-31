import { expect, test } from '@jest/globals'
import { RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSettingsChanged } from '../src/parts/HandleSettingsChanged/HandleSettingsChanged.ts'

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

const lines = Array.from({ length: 40 }, (_, index) => `line ${index + 1}`).join('\n')

test('handleSettingsChanged applies changed typography and keeps the top visible row', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (key: string): Promise<unknown> => {
        const values: Record<string, unknown> = {
          'editor.fontSize': 18,
          'editor.lineHeight': 30,
        }
        return values[key]
      },
    }),
  )
  using _textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 180,
  })
  const state = {
    ...createDefaultState(),
    contentLeft: lines,
    contentRight: lines,
    height: 300,
    itemHeight: 20,
    minimumSliderSize: 30,
    minLineY: 5,
    totalLineCount: 40,
    totalLineCountLeft: 40,
    totalLineCountRight: 40,
  }

  const result = await handleSettingsChanged(state)

  expect(result).toMatchObject({
    charWidth: 18,
    deltaY: 150,
    fontSize: 18,
    itemHeight: 30,
    minLineY: 5,
  })
  expect(result.visibleLinesRight.length).toBeGreaterThan(0)
})

test('handleSettingsChanged leaves the state unchanged when settings match the current typography', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (): Promise<unknown> => undefined,
    }),
  )
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 90,
  })
  const state = {
    ...createDefaultState(),
    contentLeft: lines,
    contentRight: lines,
    height: 300,
    minimumSliderSize: 30,
    totalLineCount: 40,
    totalLineCountLeft: 40,
    totalLineCountRight: 40,
  }

  const result = await handleSettingsChanged(state)

  expect(textMeasurementWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({ charWidth: 9, fontFamily: 'monospace', fontSize: 12, itemHeight: 20, letterSpacing: 0 })
})
