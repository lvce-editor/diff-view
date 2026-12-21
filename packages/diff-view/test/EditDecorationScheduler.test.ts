import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { DiffWorker, ExtensionManagementWorker, RendererWorker, SyntaxHighlightingWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { EditDecorationDelay, scheduleEditDecorations, updateEditDecorations } from '../src/parts/EditDecorationScheduler/EditDecorationScheduler.ts'
import { clearLanguageCache } from '../src/parts/GetLanguages/GetLanguages.ts'
import { createStateStore } from './RunEdit/RunEdit.ts'

beforeEach(() => {
  clearLanguageCache()
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

const changes: readonly InlineDiffChange[] = [{ leftIndex: 0, rightIndex: 0, type: 1 }]

const createEditedState = (): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'alpha!',
    editVersion: 1,
    height: 200,
    id: 7,
    itemHeight: 20,
    maxLineY: 10,
    tokenizedLinesLeft: [['alpha', 'Token Text']],
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
    uriLeft: '/tmp/a.ts',
    uriRight: '/tmp/b.ts',
  }
}

const registerLanguages = (): ReturnType<typeof ExtensionManagementWorker.registerMockRpc> => {
  return ExtensionManagementWorker.registerMockRpc({
    'Extensions.getLanguages': async (): Promise<readonly unknown[]> => [{ extensions: ['.ts'], id: 'typescript', tokenize: 'typescript.js' }],
  })
}

test('updateEditDecorations re-diffs both sides but re-tokenizes only the modified side', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': async (): Promise<readonly InlineDiffChange[]> => changes })
  using _languages = registerLanguages()
  using syntaxRpc = SyntaxHighlightingWorker.registerMockRpc({
    'Tokenizer.load': async (): Promise<void> => {},
    'Tokenizer.tokenizeCodeBlock': async (): Promise<readonly (readonly string[])[]> => [['alpha!', 'Token Text']],
  })
  const store = createStateStore(createEditedState())

  const applied = await updateEditDecorations(store.context)

  const result = store.getState()
  expect(applied).toBe(true)
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['alpha!'], { ignoreTrimWhitespace: false }]])
  expect(syntaxRpc.invocations.filter(([method]) => method === 'Tokenizer.tokenizeCodeBlock').map(([, content]) => content)).toStrictEqual(['alpha!'])
  expect(result.inlineChanges).toBe(changes)
  expect(result.tokenizedLinesLeft).toStrictEqual([['alpha', 'Token Text']])
  expect(result.tokenizedLinesRight).toStrictEqual([['alpha!', 'Token Text']])
})

test('updateEditDecorations drops the result when a newer edit happened meanwhile', async (): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<readonly InlineDiffChange[]>()
  using _diffWorkerRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': (): Promise<readonly InlineDiffChange[]> => promise })
  using _languages = registerLanguages()
  using _syntaxRpc = SyntaxHighlightingWorker.registerMockRpc({})
  const store = createStateStore(createEditedState())

  const pending = updateEditDecorations(store.context)
  store.setState({ ...store.getState(), contentRight: 'alpha!!', editVersion: 2 })
  resolve(changes)

  expect(await pending).toBe(false)
  expect(store.getState().inlineChanges).not.toBe(changes)
})

test('scheduleEditDecorations re-diffs once after typing pauses and then requests a render', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': async (): Promise<readonly InlineDiffChange[]> => changes })
  using _languages = registerLanguages()
  using _syntaxRpc = SyntaxHighlightingWorker.registerMockRpc({})
  using rendererWorkerRpc = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': async (): Promise<void> => {} })
  const store = createStateStore(createEditedState())

  scheduleEditDecorations(store.context)
  await jest.advanceTimersByTimeAsync(EditDecorationDelay - 1)
  // Another key restarts the delay.
  scheduleEditDecorations(store.context)
  await jest.advanceTimersByTimeAsync(EditDecorationDelay - 1)
  expect(diffWorkerRpc.invocations).toStrictEqual([])

  await jest.advanceTimersByTimeAsync(1)
  await jest.runAllTimersAsync()

  expect(diffWorkerRpc.invocations).toHaveLength(1)
  expect(store.getState().inlineChanges).toBe(changes)
  expect(rendererWorkerRpc.invocations).toStrictEqual([['Viewlet.requestRender', 7]])
})

test('scheduleEditDecorations does not request a render when the diff view did not change', async (): Promise<void> => {
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly InlineDiffChange[]> => {
      throw new Error('diff worker failed')
    },
  })
  using _languages = registerLanguages()
  using _syntaxRpc = SyntaxHighlightingWorker.registerMockRpc({})
  using rendererWorkerRpc = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': async (): Promise<void> => {} })
  const state = createEditedState()
  const store = createStateStore(state)

  scheduleEditDecorations(store.context)
  await jest.advanceTimersByTimeAsync(EditDecorationDelay)
  await jest.runAllTimersAsync()

  expect(store.getState()).toBe(state)
  expect(rendererWorkerRpc.invocations).toStrictEqual([])
})
