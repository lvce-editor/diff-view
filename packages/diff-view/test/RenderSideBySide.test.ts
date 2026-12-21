import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getRenderSideBySide, saveRenderSideBySide } from '../src/parts/RenderSideBySide/RenderSideBySide.ts'

test.each([
  [undefined, true],
  [true, true],
  [false, false],
  ['false', true],
] as const)('getRenderSideBySide reads diffEditor.renderSideBySide %p as %p', async (value, expected): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<unknown> => value,
  })

  expect(await getRenderSideBySide()).toBe(expected)
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'diffEditor.renderSideBySide']])
})

test.each([
  ['inline', false],
  ['side-by-side', true],
] as const)('saveRenderSideBySide saves %s as diffEditor.renderSideBySide %p', async (diffMode, expected): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {},
  })

  await saveRenderSideBySide(diffMode)

  expect(mockRpc.invocations).toStrictEqual([['Preferences.update', { 'diffEditor.renderSideBySide': expected }]])
})
