// cspell:ignore wght
import { expect, test } from '@jest/globals'
import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import { measureCharWidth } from '../src/parts/MeasureCharWidth/MeasureCharWidth.ts'

test('measureCharWidth loads the bundled Fira Code font before measuring it', async (): Promise<void> => {
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.ensureFont': async (): Promise<void> => {},
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 95,
  })

  const result = await measureCharWidth({ assetDir: '/assets', fontFamily: "'Fira Code'", fontSize: 15, letterSpacing: 0.5 })

  expect(result).toBe(9.5)
  expect(textMeasurementWorkerRpc.invocations).toStrictEqual([
    ['TextMeasurement.ensureFont', 'Fira Code', "url('/assets/fonts/files/fira-code-latin-wght-normal.woff2')"],
    ['TextMeasurement.measureTextWidth', 'MMMMMMMMMM', 400, 15, "'Fira Code'", 0.5, false, 0],
  ])
})

test('measureCharWidth measures other fonts without loading them', async (): Promise<void> => {
  using textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 72,
  })

  const result = await measureCharWidth({ assetDir: '', fontFamily: 'monospace', fontSize: 12, letterSpacing: 0 })

  expect(result).toBeCloseTo(7.2)
  expect(textMeasurementWorkerRpc.invocations).toStrictEqual([['TextMeasurement.measureTextWidth', 'MMMMMMMMMM', 400, 12, 'monospace', 0, false, 0]])
})

test('measureCharWidth returns undefined for an invalid measurement', async (): Promise<void> => {
  using _textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 0,
  })

  expect(await measureCharWidth({ assetDir: '', fontFamily: 'monospace', fontSize: 12, letterSpacing: 0 })).toBeUndefined()
})

test('measureCharWidth returns undefined when the font cannot be loaded', async (): Promise<void> => {
  using _textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.ensureFont': async (): Promise<void> => {
      throw new Error('font not found')
    },
  })

  expect(await measureCharWidth({ assetDir: '', fontFamily: 'Fira Code', fontSize: 15, letterSpacing: 0 })).toBeUndefined()
})
