import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { runEdit } from './RunEdit/RunEdit.ts'

test('handleBeforeInput applies insertText with data', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      return []
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha',
    contentRight: 'eta',
    errorRightMessage: '',
    inputValue: '',
    maxInputLines: 100,
    renderModeRight: 'text' as const,
    rightEditor: {
      cursorColumnIndex: 0,
      cursorRowIndex: 0,
    },
  }

  const result = await runEdit(state, handleBeforeInput, 'insertText', 'b')

  expect(result.contentRight).toBe('beta')
  expect(diffWorkerRpc.invocations.length).toBeGreaterThan(0)
})

test('handleBeforeInput returns state unchanged for unknown input types', async (): Promise<void> => {
  const state = createDefaultState()
  const result = await runEdit(state, handleBeforeInput, 'insertParagraph', '')
  expect(result).toBe(state)
})

test('handleBeforeInput with search input focused appends typed text to the search query only', async (): Promise<void> => {
  const state = {
    ...createDefaultState(),
    focus: DiffEditorWhenExpression.FocusDiffSearchInput,
    searchQuery: 'alp',
    searchVisible: true,
  }

  const { contentRight, inputValue } = state
  const result = await runEdit(state, handleBeforeInput, 'insertText', 'ha')

  expect(result.searchQuery).toBe('alpha')
  expect(result.contentRight).toBe(contentRight)
  expect(result.inputValue).toBe(inputValue)
})

test('handleBeforeInput with search input focused deletes the last search character on backspace', async (): Promise<void> => {
  const state = {
    ...createDefaultState(),
    focus: DiffEditorWhenExpression.FocusDiffSearchInput,
    searchQuery: 'weight',
    searchVisible: true,
  }

  const result = await runEdit(state, handleBeforeInput, 'deleteContentBackward', null)

  expect(result.searchQuery).toBe('weigh')
})
