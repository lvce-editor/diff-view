import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getRenderIndicators } from '../src/parts/GetRenderIndicators/GetRenderIndicators.ts'

test.each([
  [undefined, true],
  [true, true],
  [false, false],
] as const)('getRenderIndicators returns %p as %p', async (value, expected): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (key: string): Promise<unknown> => (key === 'diffEditor.renderIndicators' ? value : undefined),
  })
  expect(await getRenderIndicators()).toBe(expected)
})
