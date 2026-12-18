import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { save } from '../src/parts/Save/Save.ts'
import { createStateStore } from './RunEdit/RunEdit.ts'

const uri = 'diff:///tmp/before.txt<->/tmp/after.txt'

const createModifiedState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'alpha\nbeta',
    modified: true,
    savedContentRight: 'alpha',
    uri,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
    ...overrides,
  }
}

test('save writes the modified side to its uri and clears the dirty marker', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {},
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const store = createStateStore(createModifiedState())

  await save(store.context)

  expect(mockRpc.invocations).toEqual([
    ['FileSystem.writeFile', '/tmp/after.txt', 'alpha\nbeta'],
    ['Main.handleModifiedStatusChange', uri, false],
  ])
  expect(store.getState().modified).toBe(false)
  expect(store.getState().savedContentRight).toBe('alpha\nbeta')
})

test('save restores the line endings of the loaded file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {},
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const store = createStateStore(createModifiedState({ contentRight: 'a\nb\nc', lineEndingRight: '\r\n' }))

  await save(store.context)

  expect(mockRpc.invocations[0]).toEqual(['FileSystem.writeFile', '/tmp/after.txt', 'a\r\nb\r\nc'])
})

test('save does nothing when there are no unsaved changes', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state = createModifiedState({ modified: false })
  const store = createStateStore(state)

  await save(store.context)

  expect(mockRpc.invocations).toEqual([])
  expect(store.getState()).toBe(state)
})

test('save does nothing for a modified side without a file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const store = createStateStore(createModifiedState({ uriRight: 'data://beta' }))

  await save(store.context)

  expect(mockRpc.invocations).toEqual([])
  expect(store.getState().modified).toBe(true)
})

test('save keeps the tab dirty when an edit arrives while the file is written', async (): Promise<void> => {
  const store = createStateStore(createModifiedState())
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {
      store.setState({ ...store.getState(), contentRight: 'alpha\nbeta!' })
    },
  })

  await save(store.context)

  expect(mockRpc.invocations).toEqual([['FileSystem.writeFile', '/tmp/after.txt', 'alpha\nbeta']])
  expect(store.getState().modified).toBe(true)
  expect(store.getState().savedContentRight).toBe('alpha\nbeta')
})
