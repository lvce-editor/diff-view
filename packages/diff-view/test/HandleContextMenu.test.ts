import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleContextMenu } from '../src/parts/HandleContextMenu/HandleContextMenu.ts'

test('handleContextMenu shows context menu and does not change state', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })

  const state = { ...createDefaultState(), leftWidth: 200, x: 0 }

  const result = await handleContextMenu(state, 2, 300, 20)

  expect(mockRpc.invocations).toStrictEqual([['ContextMenu.show2', 1, 321_678, 300, 20, { menuId: 321_678, side: 'right' }]])
  expect(result).toBe(state)
})

test('handleContextMenu on the left pane passes the left side', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })

  const state = { ...createDefaultState(), leftWidth: 200, x: 0 }

  await handleContextMenu(state, 2, 10, 20)

  expect(mockRpc.invocations).toStrictEqual([['ContextMenu.show2', 1, 321_678, 10, 20, { menuId: 321_678, side: 'left' }]])
})

test('handleContextMenu on the top pane of the vertical layout passes the left side', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })

  const state = { ...createDefaultState(), layout: 'vertical' as const, leftWidth: 200, x: 0, y: 0 }

  await handleContextMenu(state, 2, 500, 20)

  expect(mockRpc.invocations).toStrictEqual([['ContextMenu.show2', 1, 321_678, 500, 20, { menuId: 321_678, side: 'left' }]])
})

test('handleContextMenu in inline mode passes the right side', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })

  const state = { ...createDefaultState(), diffMode: 'inline' as const, leftWidth: 200, x: 0 }

  await handleContextMenu(state, 2, 10, 20)

  expect(mockRpc.invocations).toStrictEqual([['ContextMenu.show2', 1, 321_678, 10, 20, { menuId: 321_678, side: 'right' }]])
})
