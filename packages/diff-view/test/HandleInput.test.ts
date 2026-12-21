import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleInput } from '../src/parts/HandleInput/HandleInput.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'
import { runEdit } from './RunEdit/RunEdit.ts'

test('handleInput inserts input at the start of the right content and recomputes the diff', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['alpha'], ['gamma beta']])
      return [
        { leftIndex: 0, rightIndex: 0, type: 2 },
        { leftIndex: 0, rightIndex: 0, type: 1 },
      ]
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'beta',
    height: 40,
    itemHeight: 20,
    maxLineY: 1,
    minimumSliderSize: 30,
    totalLineCount: 1,
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  const result = await runEdit(state, handleInput, 'gamma ')

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['gamma beta'], { ignoreTrimWhitespace: false }]])
  expect(result).toMatchObject({
    contentRight: 'gamma beta',
    inputValue: 'gamma ',
    maxLineY: 1,
    minLineY: 0,
    totalLineCount: 1,
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
    visibleLinesRight: [
      {
        lineNumber: 1,
        tokens: [
          { text: 'g', type: 'DiffToken--changed DiffToken--inserted' },
          { text: 'a', type: '' },
          { text: 'mma bet', type: 'DiffToken--changed DiffToken--inserted' },
          { text: 'a', type: '' },
        ],
        type: VisibleLineType.Added,
      },
    ],
  })
})

test('handleInput applies the hidden input value before the stable right content', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['alpha'], ['gamma !beta']])
      return [
        { leftIndex: 0, rightIndex: 0, type: 2 },
        { leftIndex: 0, rightIndex: 0, type: 1 },
      ]
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'gamma beta',
    inputValue: 'gamma ',
    rightEditor: {
      cursorColumnIndex: 6,
      cursorRowIndex: 0,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  const result = await runEdit(state, handleInput, 'gamma !')

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['gamma !beta'], { ignoreTrimWhitespace: false }]])
  expect(result.contentRight).toBe('gamma !beta')
  expect(result.inputValue).toBe('gamma !')
})

test('handleInput supports shrinking the hidden input value', async (): Promise<void> => {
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

  const result = await runEdit(state, handleInput, 'gamma')

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['alpha'], ['gammaBeta'], { ignoreTrimWhitespace: false }]])
  expect(result.contentRight).toBe('gammaBeta')
  expect(result.inputValue).toBe('gamma')
})

test('handleInput returns the same state for unchanged input value', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      throw new Error('should not diff unchanged input')
    },
  })
  const state = {
    ...createDefaultState(),
    inputValue: 'gamma ',
  }

  const result = await runEdit(state, handleInput, 'gamma ')

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})

test('handleInput inserts a typed key after the keys typed before it, even when the textarea value lacks them', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'one ',
    contentRight: 'one ab',
    inputValue: 'ab',
    rightEditor: {
      ...createDefaultState().rightEditor,
      cursorColumnIndex: 6,
      cursorRowIndex: 0,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  // A render reset the textarea to 'a' before 'c' was typed, so the textarea holds 'ac'.
  const result = handleInput(state, 'ac', 'insertText', 'c')

  expect(result.contentRight).toBe('one abc')
  expect(result.inputValue).toBe('abc')
  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 7, cursorRowIndex: 0 })
})

test('handleInput uses the textarea value for input without typed text', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'one ',
    contentRight: 'one ab',
    inputValue: 'ab',
    rightEditor: {
      ...createDefaultState().rightEditor,
      cursorColumnIndex: 6,
      cursorRowIndex: 0,
    },
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
  }

  const result = handleInput(state, 'abç', 'insertCompositionText', 'ç')

  expect(result.contentRight).toBe('one abç')
  expect(result.inputValue).toBe('abç')
})
