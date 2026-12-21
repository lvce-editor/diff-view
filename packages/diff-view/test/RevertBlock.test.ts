import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { revertBlock, revertSelectedRanges } from '../src/parts/RevertBlock/RevertBlock.ts'
import { undo } from '../src/parts/Undo/Undo.ts'

// Left: a / c. Right: a / b / c. The middle line is an inserted block.
const insertionState = (cursorRowIndex: number): DiffViewState => ({
  ...createDefaultState(),
  contentLeft: 'a\nc',
  contentRight: 'a\nb\nc',
  deltaY: 0,
  errorLeftMessage: '',
  errorRightMessage: '',
  height: 40,
  inlineChanges: [
    { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
    { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
    { leftIndex: 1, rightIndex: 2, type: InlineDiffChangeType.None },
  ],
  inputValue: '',
  itemHeight: 20,
  minimumSliderSize: 30,
  renderModeLeft: 'text' as const,
  renderModeRight: 'text' as const,
  rightEditor: {
    cursorColumnIndex: 0,
    cursorRowIndex,
  },
})

test('revertBlock removes an inserted block and marks the document as edited', async (): Promise<void> => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      return []
    },
  })
  const state = insertionState(1)

  const result = await revertBlock(state, 0)

  expect(mockRpc.invocations.length).toBeGreaterThan(0)
  expect(result.contentRight).toBe('a\nc')
  expect(result.modified).toBe(true)
  expect(result.inputSource).toBe(InputSource.User)
  expect(result.inputValue).toBe('')
  expect(result.rightEditor.cursorRowIndex).toBe(1)
})

test('revertBlock returns the same state for an unknown hunk index', async (): Promise<void> => {
  const state = insertionState(1)

  const result = await revertBlock(state, 3)

  expect(result).toBe(state)
})

test('revertBlock returns the same state when the right side is not editable text', async (): Promise<void> => {
  const state = { ...insertionState(1), renderModeRight: 'image' as const }

  const result = await revertBlock(state, 0)

  expect(result).toBe(state)
})

test('revertSelectedRanges reverts the hunk touching the cursor row', async (): Promise<void> => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      return []
    },
  })
  const state = insertionState(1)

  const result = await revertSelectedRanges(state)

  expect(mockRpc.invocations.length).toBeGreaterThan(0)
  expect(result.contentRight).toBe('a\nc')
})

test('revertSelectedRanges leaves hunks alone when the cursor is outside them', async (): Promise<void> => {
  const state = insertionState(2)

  const result = await revertSelectedRanges(state)

  expect(result).toBe(state)
})

test('revertBlock can be undone', async (): Promise<void> => {
  using _mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      return []
    },
  })
  const state = insertionState(1)

  const reverted = await revertBlock(state, 0)
  const result = undo(reverted)

  expect(reverted.contentRight).toBe('a\nc')
  expect(result.contentRight).toBe('a\nb\nc')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 1 })
})
