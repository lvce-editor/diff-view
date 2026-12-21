import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { jumpToNextChange } from '../src/parts/JumpToNextChange/JumpToNextChange.ts'
import { jumpToPreviousChange } from '../src/parts/JumpToPreviousChange/JumpToPreviousChange.ts'

const lineCount = 100
const changedRows = [10, 50, 80]

// Each changed row is a deletion followed by an insertion, which is one visible row in side-by-side mode.
const createInlineChanges = (changed: readonly number[], count: number): InlineDiffChange[] => {
  const inlineChanges: InlineDiffChange[] = []
  for (let index = 0; index < count; index++) {
    if (changed.includes(index)) {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 2 }, { leftIndex: index, rightIndex: index, type: 1 })
    } else {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
    }
  }
  return inlineChanges
}

const createState = (changed: readonly number[] = changedRows): DiffViewState => {
  const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index}`)
  const linesRight = linesLeft.map((line, index) => (changed.includes(index) ? `changed ${index}` : line))
  return {
    ...createDefaultState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    inlineChanges: createInlineChanges(changed, lineCount),
    totalLineCount: lineCount,
    totalLineCountLeft: lineCount,
    totalLineCountRight: lineCount,
  }
}

const withCursor = (state: DiffViewState, cursorRowIndex: number): DiffViewState => {
  const { rightEditor } = state
  return { ...state, rightEditor: { ...rightEditor, cursorRowIndex } }
}

test('jumpToNextChange moves the cursor to the first change after it and reveals it with context', (): void => {
  const result = jumpToNextChange(createState())
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 10 })
  expect(result).toMatchObject({ minLineY: 7 })
})

test('jumpToNextChange skips the change the cursor is on', (): void => {
  const result = jumpToNextChange(withCursor(createState(), 10))
  expect(result.rightEditor.cursorRowIndex).toBe(50)
  expect(result).toMatchObject({ minLineY: 47 })
})

test('jumpToNextChange wraps from the last change to the first', (): void => {
  const result = jumpToNextChange(withCursor(createState(), 80))
  expect(result.rightEditor.cursorRowIndex).toBe(10)
  expect(result).toMatchObject({ minLineY: 7 })
})

test('jumpToPreviousChange moves to the closest change before the cursor', (): void => {
  const result = jumpToPreviousChange(withCursor(createState(), 55))
  expect(result.rightEditor.cursorRowIndex).toBe(50)
})

test('jumpToPreviousChange goes to the start of the change the cursor is inside', (): void => {
  const result = jumpToPreviousChange(withCursor(createState(), 80))
  expect(result.rightEditor.cursorRowIndex).toBe(50)
})

test('jumpToPreviousChange wraps from the first change to the last', (): void => {
  const result = jumpToPreviousChange(withCursor(createState(), 10))
  expect(result.rightEditor.cursorRowIndex).toBe(80)
  expect(result).toMatchObject({ minLineY: 77 })
})

test('jump commands keep the state unchanged when there are no changes', (): void => {
  const state = createState([])
  expect(jumpToNextChange(state)).toBe(state)
  expect(jumpToPreviousChange(state)).toBe(state)
})

test('jump commands keep the state unchanged for identical files', (): void => {
  const state = { ...createDefaultState(), contentLeft: 'a\nb', contentRight: 'a\nb', inlineChanges: [] }
  expect(jumpToNextChange(state)).toBe(state)
  expect(jumpToPreviousChange(state)).toBe(state)
})

test('jumpToNextChange targets the first changed row in inline mode', (): void => {
  const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index}`)
  const linesRight = linesLeft.map((line, index) => (changedRows.includes(index) ? `changed ${index}` : line))
  const state = {
    ...createState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    diffMode: 'inline' as const,
  }
  const result = jumpToNextChange(state)
  expect(result.rightEditor.cursorRowIndex).toBe(10)
  expect(result).toMatchObject({ minLineY: 7 })
})

test('jumpToNextChange targets a deletion-only hunk at its deleted row', (): void => {
  // The left side has one extra line that is deleted at row 50, so the right side has no line for it.
  const linesLeft = Array.from({ length: lineCount + 1 }, (_, index) => `line ${index}`)
  const linesRight = Array.from({ length: lineCount }, (_, index) => `line ${index < 50 ? index : index + 1}`)
  const inlineChanges: InlineDiffChange[] = []
  for (let index = 0; index < 50; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  inlineChanges.push({ leftIndex: 50, rightIndex: 50, type: 2 })
  for (let index = 51; index <= lineCount; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index - 1, type: 0 })
  }
  const state = {
    ...createDefaultState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    inlineChanges,
    totalLineCount: lineCount + 1,
    totalLineCountLeft: lineCount + 1,
    totalLineCountRight: lineCount,
  }
  const result = jumpToNextChange(state)
  expect(result.rightEditor.cursorRowIndex).toBe(50)
  expect(result).toMatchObject({ minLineY: 47 })
})

test('jumpToNextChange announces the change it moved to', (): void => {
  const result = jumpToNextChange(withCursor(createState(), 10))
  expect(result.ariaAnnouncement).toBe('Change 2 of 3: original line 51, 1 lines changed, modified line 51, 1 lines changed')
})

test('jumpToPreviousChange announces the change it wrapped to', (): void => {
  const result = jumpToPreviousChange(withCursor(createState(), 10))
  expect(result.ariaAnnouncement).toBe('Change 3 of 3: original line 81, 1 lines changed, modified line 81, 1 lines changed')
})

test('jumpToNextChange keeps the announcement empty when there are no changes', (): void => {
  const result = jumpToNextChange(createState([]))
  expect(result.ariaAnnouncement).toBe('')
})
