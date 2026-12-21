import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { toggleDiffMode } from '../src/parts/ToggleDiffMode/ToggleDiffMode.ts'

test('toggleDiffMode switches from side-by-side to inline and saves diffEditor.renderSideBySide false', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {},
  })
  const state = createDefaultState()

  const result = await toggleDiffMode(state)

  expect(result.diffMode).toBe('inline')
  expect(mockRpc.invocations).toStrictEqual([['Preferences.update', { 'diffEditor.renderSideBySide': false }]])
})

test('toggleDiffMode switches from inline to side-by-side and saves diffEditor.renderSideBySide true', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {},
  })
  const state = {
    ...createDefaultState(),
    diffMode: 'inline' as const,
  }

  const result = await toggleDiffMode(state)

  expect(result.diffMode).toBe('side-by-side')
  expect(mockRpc.invocations).toStrictEqual([['Preferences.update', { 'diffEditor.renderSideBySide': true }]])
})

test('toggleDiffMode records that the user chose the mode', async (): Promise<void> => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {},
  })

  const result = await toggleDiffMode(createDefaultState())

  expect(result.diffModeExplicit).toBe(true)
})

test('toggleDiffMode still switches the open diff when saving the setting fails', async (): Promise<void> => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {
      throw new Error('settings.json is read-only')
    },
  })

  const result = await toggleDiffMode(createDefaultState())

  expect(result.diffMode).toBe('inline')
})
