import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { applyProvisionalEdit } from '../src/parts/ApplyProvisionalEdit/ApplyProvisionalEdit.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { runEditCommandWith } from '../src/parts/EditCommand/EditCommand.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'
import { createStateStore } from './RunEdit/RunEdit.ts'

const { Deletion, Insertion, None } = InlineDiffChangeType

const inlineChanges: readonly InlineDiffChange[] = [
  { leftIndex: 0, rightIndex: 0, type: Deletion },
  { leftIndex: 0, rightIndex: 0, type: Insertion },
  { leftIndex: 1, rightIndex: 1, type: None },
  { leftIndex: 2, rightIndex: 2, type: None },
]

const createLoadedState = (): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'let a = 1\nlet b = 2\nlet c = 3',
    contentRight: 'let a = 9\nlet b = 2\nlet c = 3',
    height: 200,
    inlineChanges,
    itemHeight: 20,
    maxLineY: 10,
    rightEditor: { cursorColumnIndex: 9, cursorRowIndex: 1 },
    tokenizedLinesLeft: [
      ['let', 'Token Keyword', ' a = 1', 'Token Text'],
      ['let', 'Token Keyword', ' b = 2', 'Token Text'],
      ['let', 'Token Keyword', ' c = 3', 'Token Text'],
    ],
    tokenizedLinesRight: [
      ['let', 'Token Keyword', ' a = 9', 'Token Text'],
      ['let', 'Token Keyword', ' b = 2', 'Token Text'],
      ['let', 'Token Keyword', ' c = 3', 'Token Text'],
    ],
    totalLineCount: 3,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
  }
}

const getRowTexts = (state: DiffViewState): readonly string[] => {
  const { visibleLinesRight } = state
  return visibleLinesRight.map((line) => line.tokens.map((token) => token.text).join(''))
}

const runEditBeforeDiff = async (state: DiffViewState, edit: (state: DiffViewState) => DiffViewState): Promise<DiffViewState> => {
  const store = createStateStore(state)
  const scheduled: DiffViewState[] = []
  await runEditCommandWith(
    store.context,
    (_context, edited) => {
      scheduled.push(edited)
    },
    edit,
  )
  expect(scheduled).toStrictEqual([store.getState()])
  return store.getState()
}

test('typing shows the edited line before the re-diff, keeping the diff rows and highlighting', async (): Promise<void> => {
  const state = createLoadedState()
  const result = await runEditBeforeDiff(state, (current) => handleBeforeInput(current, 'insertText', '0'))

  expect(result.contentRight).toBe('let a = 9\nlet b = 20\nlet c = 3')
  expect(result.inlineChanges).toBe(inlineChanges)
  expect(getRowTexts(result)).toStrictEqual(['let a = 9', 'let b = 20', 'let c = 3'])
  const { tokenizedLinesRight } = result
  expect(tokenizedLinesRight[1]).toStrictEqual(['let', 'Token Keyword', ' b = 20', 'Token Text'])
  const { tokenizedLinesRight: originalTokens } = state
  expect(tokenizedLinesRight[2]).toBe(originalTokens[2])
})

test('Enter shows the new line before the re-diff and moves the following rows down', async (): Promise<void> => {
  const result = await runEditBeforeDiff(createLoadedState(), insertLineBreak)

  expect(result.contentRight).toBe('let a = 9\nlet b = 2\n\nlet c = 3')
  expect(getRowTexts(result)).toStrictEqual(['let a = 9', 'let b = 2', '', 'let c = 3'])
  expect(result.inlineChanges).toStrictEqual([
    ...inlineChanges.slice(0, 3),
    { leftIndex: -1, rightIndex: 2, type: Insertion },
    { leftIndex: 2, rightIndex: 3, type: None },
  ])
  expect(result.totalLineCount).toBe(4)
  const { tokenizedLinesRight } = result
  expect(tokenizedLinesRight).toHaveLength(4)
  expect(tokenizedLinesRight[3]).toStrictEqual(['let', 'Token Keyword', ' c = 3', 'Token Text'])
})

test('applyProvisionalEdit returns the edited state when the modified side did not change', (): void => {
  const state = createLoadedState()
  const edited = { ...state, editVersion: 1 }

  expect(applyProvisionalEdit(state, edited)).toBe(edited)
})

test('applyProvisionalEdit keeps the line count of a diff that cannot be computed', (): void => {
  const state = { ...createLoadedState(), errorLeftMessage: 'not found', inlineChanges: [], totalLineCountLeft: 1 }
  const { contentRight } = state
  const edited = { ...state, contentRight: `${contentRight}\nlet d = 4`, totalLineCountRight: 4 }

  expect(applyProvisionalEdit(state, edited).totalLineCount).toBe(4)
})
