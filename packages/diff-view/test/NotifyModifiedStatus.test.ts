import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { notifyModifiedStatus, withModifiedStatus } from '../src/parts/NotifyModifiedStatus/NotifyModifiedStatus.ts'

const uri = 'diff:///tmp/before.txt<->/tmp/after.txt'

test('notifyModifiedStatus tells the editor group when the tab becomes dirty', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const state: DiffViewState = { ...createDefaultState(), modified: true, uri }

  await notifyModifiedStatus(false, state)

  expect(mockRpc.invocations).toStrictEqual([['Main.handleModifiedStatusChange', uri, true]])
})

test('notifyModifiedStatus tells the editor group when the tab becomes clean', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const state: DiffViewState = { ...createDefaultState(), modified: false, uri }

  await notifyModifiedStatus(true, state)

  expect(mockRpc.invocations).toStrictEqual([['Main.handleModifiedStatusChange', uri, false]])
})

test('notifyModifiedStatus sends nothing when the modified flag is unchanged', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state: DiffViewState = { ...createDefaultState(), modified: true, uri }

  await notifyModifiedStatus(true, state)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('notifyModifiedStatus sends nothing without a tab uri', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state: DiffViewState = { ...createDefaultState(), modified: true, uri: '' }

  await notifyModifiedStatus(false, state)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('withModifiedStatus notifies when the wrapped command changes the modified flag', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const state: DiffViewState = { ...createDefaultState(), modified: false, uri }
  const command = withModifiedStatus(async (state: DiffViewState): Promise<DiffViewState> => ({ ...state, modified: true }))

  const result = await command(state)

  expect(result.modified).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([['Main.handleModifiedStatusChange', uri, true]])
})
