import { beforeEach, expect, test } from '@jest/globals'
import { DiffWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { swapSides } from '../src/parts/SwapSides/SwapSides.ts'

beforeEach((): void => {
  RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
  })
})

const createState = (): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'one\ntwo',
    contentRight: 'one\ntwo\nthree',
    height: 60,
    itemHeight: 20,
    leftEditor: { cursorColumnIndex: 1, cursorRowIndex: 0 },
    minimumSliderSize: 30,
    rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 2 },
    uri: 'inline-diff://data://one<->/tmp/after.txt',
    uriLeft: 'data://one',
    uriRight: '/tmp/after.txt',
  }
}

test('swapSides exchanges contents, uris and cursors of both sides', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = createState()

  const result = await swapSides(state)

  expect(result).toMatchObject({
    contentLeft: 'one\ntwo\nthree',
    contentRight: 'one\ntwo',
    leftEditor: { cursorColumnIndex: 2, cursorRowIndex: 2 },
    modified: false,
    rightEditor: { cursorColumnIndex: 1, cursorRowIndex: 0 },
    savedContentRight: 'one\ntwo',
    totalLineCountLeft: 3,
    totalLineCountRight: 2,
    uriLeft: '/tmp/after.txt',
    uriRight: 'data://one',
  })
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['one', 'two', 'three'], ['one', 'two'], { ignoreTrimWhitespace: false }]])
})

test('swapSides recomputes the changes for the swapped sides', async (): Promise<void> => {
  DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      // Mock: a longer left side is reported as a deletion, a longer right side as an insertion.
      const type = beforeLines.length > afterLines.length ? 1 : 2
      return [{ leftIndex: 2, rightIndex: 2, type }]
    },
  })
  const state = createState()

  const swapped = await swapSides(state)
  const restored = await swapSides(swapped)

  expect(swapped.inlineChanges).toStrictEqual([{ leftIndex: 2, rightIndex: 2, type: 1 }])
  expect(restored.inlineChanges).toStrictEqual([{ leftIndex: 2, rightIndex: 2, type: 2 }])
})

test('swapping twice restores the original sides', async (): Promise<void> => {
  DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = createState()
  const { contentLeft, contentRight, leftEditor, rightEditor, uriLeft, uriRight } = state

  const result = await swapSides(await swapSides(state))

  expect(result).toMatchObject({ contentLeft, contentRight, leftEditor, rightEditor, uriLeft, uriRight })
})

test('swapSides keeps each side line ending and the line-ending notice', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state: DiffViewState = {
    ...createState(),
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    lineEndingLeft: '\n',
    lineEndingNotice: 'Only line endings differ (LF → CRLF)',
    lineEndingRight: '\r\n',
  }

  const result = await swapSides(state)

  expect(result).toMatchObject({
    contentLeft: 'one\ntwo\n',
    contentRight: 'one\ntwo\n',
    lineEndingLeft: '\r\n',
    lineEndingNotice: 'Only line endings differ (CRLF → LF)',
    lineEndingRight: '\n',
  })
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['one', 'two', ''], ['one', 'two', ''], { ignoreTrimWhitespace: false }]])
})

test('swapSides keeps each side byte order mark and the byte order mark notice', async (): Promise<void> => {
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state: DiffViewState = {
    ...createState(),
    byteOrderMarkLeft: false,
    byteOrderMarkRight: true,
    contentLeft: 'one\ntwo',
    contentRight: 'one\ntwo',
    lineEndingNotice: 'Only the byte order mark differs',
  }

  const result = await swapSides(state)

  expect(result).toMatchObject({
    byteOrderMarkLeft: true,
    byteOrderMarkRight: false,
    contentLeft: 'one\ntwo',
    contentRight: 'one\ntwo',
    lineEndingNotice: 'Only the byte order mark differs',
  })
  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['one', 'two'], ['one', 'two'], { ignoreTrimWhitespace: false }]])
})
