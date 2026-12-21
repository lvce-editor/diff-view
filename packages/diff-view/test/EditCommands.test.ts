import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { deleteRight } from '../src/parts/DeleteRight/DeleteRight.ts'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'
import { runEdit } from './RunEdit/RunEdit.ts'

test('insertLineBreak inserts a newline into the edit buffer', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['alpha'], ['gamma', 'Beta']])
      return []
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'gammaBeta',
    inputValue: 'gamma',
    rightEditor: {
      cursorColumnIndex: 5,
      cursorRowIndex: 0,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  const result = await runEdit(state, insertLineBreak)

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['gamma', 'Beta'], { ignoreTrimWhitespace: false }]])
  expect(result.contentRight).toBe('gamma\nBeta')
  expect(result.inputValue).toBe('gamma\n')
  expect(result.totalLineCountRight).toBe(2)
})

test('insertLineBreak returns the same state when max input lines is reached', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      throw new Error('should not diff when max input lines is reached')
    },
  })
  const state = {
    ...createDefaultState(),
    inputValue: 'first',
    maxInputLines: 1,
  }

  const result = await runEdit(state, insertLineBreak)

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})

test('deleteLeft deletes the previous edit buffer character', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['alpha'], ['gammaBeta']])
      return []
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'gamma Beta',
    inputValue: 'gamma ',
    rightEditor: {
      cursorColumnIndex: 6,
      cursorRowIndex: 0,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  const result = await runEdit(state, deleteLeft)

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['gammaBeta'], { ignoreTrimWhitespace: false }]])
  expect(result.contentRight).toBe('gammaBeta')
  expect(result.inputValue).toBe('gamma')
})

test('deleteLeft returns the same state for an empty edit buffer', async (): Promise<void> => {
  const state = createDefaultState()

  const result = await runEdit(state, deleteLeft)

  expect(result).toBe(state)
})

test('deleteRight returns the same state at the prepend boundary', async (): Promise<void> => {
  const state = createDefaultState()

  const result = await runEdit(state, deleteRight)

  expect(result).toBe(state)
})
