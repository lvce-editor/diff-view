import { expect, test } from '@jest/globals'
import { DiffWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { runEditCommand } from '../src/parts/EditCommand/EditCommand.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { createStateStore } from './RunEdit/RunEdit.ts'

const uri = 'diff:///tmp/before.txt<->/tmp/after.txt'

const createLoadedState = (): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'beta',
    height: 200,
    itemHeight: 20,
    maxLineY: 10,
    rightEditor: { cursorColumnIndex: 4, cursorRowIndex: 0 },
    savedContentRight: 'beta',
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
    uri,
  }
}

test('typing marks the tab dirty once', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  using rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const store = createStateStore(createLoadedState())

  await runEditCommand(store.context, handleBeforeInput, 'insertText', '1')
  await runEditCommand(store.context, handleBeforeInput, 'insertText', '2')

  expect(diffWorkerRpc.invocations).toHaveLength(2)
  expect(store.getState().contentRight).toBe('beta12')
  expect(store.getState().modified).toBe(true)
  expect(rendererWorkerRpc.invocations).toEqual([['Main.handleModifiedStatusChange', uri, true]])
})

test('deleting the typed text again marks the tab clean', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  using rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const store = createStateStore(createLoadedState())

  await runEditCommand(store.context, handleBeforeInput, 'insertText', 'x')
  await runEditCommand(store.context, deleteLeft)

  expect(diffWorkerRpc.invocations).toHaveLength(2)
  expect(store.getState().contentRight).toBe('beta')
  expect(store.getState().modified).toBe(false)
  expect(rendererWorkerRpc.invocations).toEqual([
    ['Main.handleModifiedStatusChange', uri, true],
    ['Main.handleModifiedStatusChange', uri, false],
  ])
})
