// cspell:ignore FEFF
import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { afterEach, expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffViewStates from '../src/parts/DiffViewStates/DiffViewStates.ts'
import { save } from '../src/parts/Save/Save.ts'
import { createStateStore } from './RunEdit/RunEdit.ts'

const bom = '\u{FEFF}'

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

  expect(mockRpc.invocations).toStrictEqual([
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

  expect(mockRpc.invocations[0]).toStrictEqual(['FileSystem.writeFile', '/tmp/after.txt', 'a\r\nb\r\nc'])
})

test('save writes the byte order mark of the loaded file back', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {},
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const store = createStateStore(createModifiedState({ byteOrderMarkRight: true, contentRight: 'a\nb', lineEndingRight: '\r\n' }))

  await save(store.context)

  expect(mockRpc.invocations[0]).toStrictEqual(['FileSystem.writeFile', '/tmp/after.txt', `${bom}a\r\nb`])
  expect(store.getState().savedContentRight).toBe('a\nb')
})

test('save does nothing when there are no unsaved changes', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state = createModifiedState({ modified: false })
  const store = createStateStore(state)

  await save(store.context)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(store.getState()).toBe(state)
})

test('save does nothing for a modified side without a file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const store = createStateStore(createModifiedState({ uriRight: 'data://beta' }))

  await save(store.context)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(store.getState().modified).toBe(true)
})

test('save does nothing for a modified side that is a source control version', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const store = createStateStore(createModifiedState({ uriRight: 'scm://?provider=git&group=index&ref=INDEX&file=a.ts' }))

  await save(store.context)

  expect(mockRpc.invocations).toStrictEqual([])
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

  expect(mockRpc.invocations).toStrictEqual([['FileSystem.writeFile', '/tmp/after.txt', 'alpha\nbeta']])
  expect(store.getState().modified).toBe(true)
  expect(store.getState().savedContentRight).toBe('alpha\nbeta')
})

afterEach(() => {
  DiffViewStates.clear()
})

const createReloadingContext = (state: DiffViewState): AsyncCommandContext<DiffViewState> => {
  // Like the viewlet registry after the view was reloaded: updates of the old state are dropped.
  return {
    getState: (): DiffViewState => state,
    updateState: async (): Promise<DiffViewState> => state,
  }
}

test('save clears the dirty marker when the diff view was reloaded while the file was written', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {},
    'Main.handleModifiedStatusChange': async (): Promise<void> => {},
  })
  const state = createModifiedState({ id: 41 })
  DiffViewStates.set(41, state, state)
  const reloaded = createModifiedState({ id: 41, modified: false, savedContentRight: 'alpha\nbeta' })
  DiffViewStates.set(41, reloaded, reloaded)

  await save(createReloadingContext(state))

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.writeFile', '/tmp/after.txt', 'alpha\nbeta'],
    ['Main.handleModifiedStatusChange', uri, false],
  ])
})

test('save does not report a reloaded diff view of another file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.writeFile': async (): Promise<void> => {},
  })
  const state = createModifiedState({ id: 42 })
  const other = createModifiedState({ id: 42, modified: false, uriRight: '/tmp/other.txt' })
  DiffViewStates.set(42, other, other)

  await save(createReloadingContext(state))

  expect(mockRpc.invocations).toStrictEqual([['FileSystem.writeFile', '/tmp/after.txt', 'alpha\nbeta']])
})
