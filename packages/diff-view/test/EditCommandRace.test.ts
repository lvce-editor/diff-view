import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { applyEditDecorations } from '../src/parts/ApplyEditDecorations/ApplyEditDecorations.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'
import { createStateStore, runEditCommandNow } from './RunEdit/RunEdit.ts'

interface DelayedDiff {
  readonly afterLines: readonly (readonly string[])[]
  readonly diffInline: (beforeLines: readonly string[], afterLines: readonly string[]) => Promise<readonly InlineDiffChange[]>
  // Starts the edits, then finishes the newest edit first and the oldest last. Returns the diff results in request order.
  readonly runInReverseOrder: (startCommands: () => readonly Promise<void>[]) => Promise<readonly (readonly InlineDiffChange[])[]>
}

// Each result is a new array, so the test can tell which edit's result ended up in the state.
const getChanges = (afterLines: readonly string[]): readonly InlineDiffChange[] => {
  return [{ leftIndex: 0, rightIndex: afterLines.length - 1, type: 1 }]
}

const createDelayedDiff = (expectedCount: number): DelayedDiff => {
  const afterLines: (readonly string[])[] = []
  const resolvers: ((changes: readonly InlineDiffChange[]) => void)[] = []
  const { promise: allRequested, resolve: resolveAllRequested } = Promise.withResolvers<void>()
  return {
    afterLines,
    diffInline: (_beforeLines: readonly string[], lines: readonly string[]): Promise<readonly InlineDiffChange[]> => {
      const { promise, resolve } = Promise.withResolvers<readonly InlineDiffChange[]>()
      afterLines.push(lines)
      resolvers.push(resolve)
      if (resolvers.length === expectedCount) {
        resolveAllRequested()
      }
      return promise
    },
    runInReverseOrder: async (startCommands: () => readonly Promise<void>[]): Promise<readonly (readonly InlineDiffChange[])[]> => {
      const commands = startCommands()
      await allRequested
      const results = afterLines.map(getChanges)
      for (let i = resolvers.length - 1; i >= 0; i--) {
        resolvers[i](results[i])
        await commands[i]
      }
      return results
    },
  }
}

const createEditableState = (contentRight: string, cursorColumnIndex: number, cursorRowIndex: number): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight,
    height: 200,
    itemHeight: 20,
    maxLineY: 10,
    rightEditor: {
      cursorColumnIndex,
      cursorRowIndex,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: contentRight.split('\n').length,
  }
}

const getRowTexts = (state: DiffViewState): readonly string[] => {
  const { visibleLinesRight } = state
  return visibleLinesRight.map((line) => line.tokens.map((token) => token.text).join(''))
}

test('concurrent typing keeps every character when re-diffs finish out of order', async (): Promise<void> => {
  const text = 'export const added = 42'
  const delayedDiff = createDelayedDiff(text.length)
  using mockRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': delayedDiff.diffInline })
  const store = createStateStore(createEditableState('', 0, 0))

  const results = await delayedDiff.runInReverseOrder(() =>
    Array.from(text, (char) => runEditCommandNow(store.context, handleBeforeInput, 'insertText', char)),
  )

  const result = store.getState()
  expect(mockRpc.invocations).toHaveLength(text.length)
  expect(result.contentRight).toBe(text)
  expect(result.inputValue).toBe(text)
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: text.length, cursorRowIndex: 0 })
  expect(result.editVersion).toBe(text.length)
  expect(result.inlineChanges).toBe(results.at(-1))
  expect(getRowTexts(result)).toStrictEqual([text])
})

test('Enter followed by quick typing keeps the first character on the new line', async (): Promise<void> => {
  const delayedDiff = createDelayedDiff(4)
  using mockRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': delayedDiff.diffInline })
  const store = createStateStore(createEditableState('alpha\nbeta', 5, 0))

  const results = await delayedDiff.runInReverseOrder(() => [
    runEditCommandNow(store.context, insertLineBreak),
    runEditCommandNow(store.context, handleBeforeInput, 'insertText', 'a'),
    runEditCommandNow(store.context, handleBeforeInput, 'insertText', 'b'),
    runEditCommandNow(store.context, handleBeforeInput, 'insertText', 'c'),
  ])

  const result = store.getState()
  expect(mockRpc.invocations).toHaveLength(4)
  expect(delayedDiff.afterLines.at(-1)).toStrictEqual(['alpha', 'abc', 'beta'])
  expect(result.contentRight).toBe('alpha\nabc\nbeta')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: 1 })
  expect(result.totalLineCountRight).toBe(3)
  expect(result.inlineChanges).toBe(results.at(-1))
})

test('quick Backspace presses remove exactly one character each', async (): Promise<void> => {
  const delayedDiff = createDelayedDiff(10)
  using mockRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': delayedDiff.diffInline })
  const store = createStateStore(createEditableState('alpha beta gamma delta', 16, 0))

  const results = await delayedDiff.runInReverseOrder(() => Array.from({ length: 10 }, () => runEditCommandNow(store.context, deleteLeft)))

  const result = store.getState()
  expect(mockRpc.invocations).toHaveLength(10)
  expect(result.contentRight).toBe('alpha  delta')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 6, cursorRowIndex: 0 })
  expect(result.inlineChanges).toBe(results.at(-1))
})

test('Backspace at the start of a line joins it with the previous line', async (): Promise<void> => {
  const delayedDiff = createDelayedDiff(1)
  using mockRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': delayedDiff.diffInline })
  const store = createStateStore(createEditableState('alpha\nBeta', 0, 1))

  await delayedDiff.runInReverseOrder(() => [runEditCommandNow(store.context, deleteLeft)])

  expect(mockRpc.invocations).toHaveLength(1)
  expect(store.getState().contentRight).toBe('alphaBeta')
  expect(store.getState().rightEditor).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 0 })
})

test('state changes made by other commands during a re-diff are kept', async (): Promise<void> => {
  const delayedDiff = createDelayedDiff(1)
  using mockRpc = DiffWorker.registerMockRpc({ 'Diff.diffInline': delayedDiff.diffInline })
  const store = createStateStore(createEditableState('beta', 4, 0))

  const results = await delayedDiff.runInReverseOrder(() => {
    const command = runEditCommandNow(store.context, handleBeforeInput, 'insertText', '!')
    // Another command changes the state while the re-diff is still running.
    store.setState({ ...store.getState(), searchQuery: 'be', searchVisible: true })
    return [command]
  })

  const result = store.getState()
  expect(mockRpc.invocations).toHaveLength(1)
  expect(result.contentRight).toBe('beta!')
  expect(result.searchQuery).toBe('be')
  expect(result.searchVisible).toBe(true)
  expect(result.inlineChanges).toBe(results[0])
})

const decorations = {
  inlineChanges: getChanges(['beta!']),
  languageIdLeft: 'plaintext',
  languageIdRight: 'plaintext',
  tokenizedLinesLeft: [],
  tokenizedLinesRight: [],
  totalLineCount: 1,
}

test('applyEditDecorations drops results for an older edit', (): void => {
  const edited = { ...createEditableState('beta!', 5, 0), editVersion: 1 }
  const latest = { ...edited, contentRight: 'beta!!', editVersion: 2 }

  expect(applyEditDecorations(latest, edited, decorations)).toBe(latest)
})

test('applyEditDecorations drops results when the diff mode changed during the re-diff', (): void => {
  const edited = { ...createEditableState('beta!', 5, 0), editVersion: 1 }
  const latest = { ...edited, diffMode: 'inline' as const }

  expect(applyEditDecorations(latest, edited, decorations)).toBe(latest)
})

test('applyEditDecorations applies results for the latest edit', (): void => {
  const edited = { ...createEditableState('beta!', 5, 0), editVersion: 1 }
  const latest = { ...edited, deltaY: 0 }

  const result = applyEditDecorations(latest, edited, decorations)

  expect(result.inlineChanges).toBe(decorations.inlineChanges)
  expect(result.languageIdRight).toBe('plaintext')
  expect(result.totalLineCount).toBe(1)
})
