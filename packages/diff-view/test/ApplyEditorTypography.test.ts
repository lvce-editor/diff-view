import { expect, test } from '@jest/globals'
import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import { applyEditorTypography } from '../src/parts/ApplyEditorTypography/ApplyEditorTypography.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { defaultEditorTypography } from '../src/parts/GetEditorTypography/GetEditorTypography.ts'

test('applyEditorTypography maps line height onto the row height without measuring when the font is unchanged', async (): Promise<void> => {
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 90,
  })
  const state = createDefaultState()

  const result = await applyEditorTypography(state, { ...defaultEditorTypography, lineHeight: 26 })

  expect(textMeasurementWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({ charWidth: 9, itemHeight: 26 })
})

test('applyEditorTypography re-measures the character width when the font size changes', async (): Promise<void> => {
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 108,
  })
  const state = createDefaultState()

  const result = await applyEditorTypography(state, { ...defaultEditorTypography, fontSize: 18 })

  expect(textMeasurementWorkerRpc.invocations).toStrictEqual([['TextMeasurement.measureTextWidth', 'MMMMMMMMMM', 400, 18, 'monospace', 0, false, 0]])
  expect(result).toMatchObject({ charWidth: 10.8, fontFamily: 'monospace', fontSize: 18, itemHeight: 20, letterSpacing: 0 })
})

test('applyEditorTypography keeps the previous character width when measurement fails', async (): Promise<void> => {
  using _textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => {
      throw new Error('measurement unavailable')
    },
  })
  const state = { ...createDefaultState(), charWidth: 7 }

  const result = await applyEditorTypography(state, { ...defaultEditorTypography, letterSpacing: 1 })

  expect(result).toMatchObject({ charWidth: 7, letterSpacing: 1 })
})
