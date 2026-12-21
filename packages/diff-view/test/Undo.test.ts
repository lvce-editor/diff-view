import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { deleteRight } from '../src/parts/DeleteRight/DeleteRight.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'
import { moveCursorLeft, moveCursorRight } from '../src/parts/MoveCursor/MoveCursor.ts'
import { setCursorPosition } from '../src/parts/SetCursorPosition/SetCursorPosition.ts'
import { redo, undo } from '../src/parts/Undo/Undo.ts'

const createState = (contentRight: string, cursorColumnIndex: number): DiffViewState => ({
  ...createDefaultState(),
  contentLeft: 'left',
  contentRight,
  maxInputLines: 100,
  rightEditor: {
    cursorColumnIndex,
    cursorRowIndex: 0,
  },
  savedContentRight: contentRight,
})

const type = (state: DiffViewState, text: string): DiffViewState => {
  let current = state
  for (const char of text) {
    current = handleBeforeInput(current, 'insertText', char)
  }
  return current
}

test('undo removes the last typed word with its leading space', (): void => {
  const typed = type(createState('', 0), 'export const added = 42')
  expect(typed.contentRight).toBe('export const added = 42')

  const result = undo(typed)

  expect(result.contentRight).toBe('export const added =')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 20, cursorRowIndex: 0 })
  expect(result.inputValue).toBe('')
  expect(result.editVersion).toBe(typed.editVersion + 1)
})

test('repeated undo removes one word at a time', (): void => {
  let current = type(createState('', 0), 'export const added = 42')
  const results: string[] = []
  for (let i = 0; i < 6; i++) {
    current = undo(current)
    const { contentRight } = current
    results.push(contentRight)
  }
  expect(results).toStrictEqual(['export const added =', 'export const added', 'export const', 'export', '', ''])
})

test('consecutive spaces start a new undo stop before the next word', (): void => {
  const typed = type(createState('', 0), 'abc  d')

  expect(undo(typed).contentRight).toBe('abc  ')
  expect(undo(undo(typed)).contentRight).toBe('abc')
})

test('undo restores the saved content and clears the modified flag', (): void => {
  const typed = type(createState('alpha', 5), ' beta')
  expect(typed.modified).toBe(true)

  const result = undo(typed)

  expect(result.contentRight).toBe('alpha')
  expect(result.modified).toBe(false)
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 0 })
})

test('redo reapplies the undone word and moves the cursor behind it', (): void => {
  const typed = type(createState('', 0), 'one two')
  const undone = undo(undo(typed))
  expect(undone.contentRight).toBe('')

  const redone = redo(undone)
  expect(redone.contentRight).toBe('one')
  expect(redone.rightEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: 0 })
  expect(redo(redone).contentRight).toBe('one two')
  const redoneTwice = redo(redone)
  expect(redo(redoneTwice)).toBe(redoneTwice)
})

test('a new edit clears the redo stack', (): void => {
  const undone = undo(type(createState('', 0), 'one two'))
  const edited = type(undone, 'x')

  expect(edited.contentRight).toBe('onex')
  expect(redo(edited)).toBe(edited)
})

test('moving the cursor starts a new undo stop', (): void => {
  const typedFirst = type(createState('', 0), 'abc')
  const moved = moveCursorRight(moveCursorLeft(typedFirst))
  const typed = type({ ...moved, inputValue: '' }, 'def')

  expect(typed.contentRight).toBe('abcdef')
  expect(undo(typed).contentRight).toBe('abc')
})

test('consecutive Backspace presses are undone together, separately from the typing', (): void => {
  const typed = type(createState('', 0), 'hello')
  const deleted = deleteLeft(deleteLeft(typed))
  const undone = undo(deleted)

  expect(deleted.contentRight).toBe('hel')
  expect(undone.contentRight).toBe('hello')
  expect(undone.rightEditor).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 0 })
  expect(undo(undone).contentRight).toBe('')
})

test('consecutive Delete presses are undone together', (): void => {
  let deleted = createState('one two three', 3)
  for (let i = 0; i < 4; i++) {
    deleted = deleteRight(deleted)
  }
  const undone = undo(deleted)

  expect(deleted.contentRight).toBe('one three')
  expect(undone.contentRight).toBe('one two three')
  expect(undone.rightEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: 0 })
})

test('a line break is its own undo stop', (): void => {
  const withLineBreak = insertLineBreak(type(createState('', 0), 'ab'))
  const typed = type(withLineBreak, 'cd')
  const undoneOnce = undo(typed)
  const undoneTwice = undo(undoneOnce)

  expect(typed.contentRight).toBe('ab\ncd')
  expect(undoneOnce.contentRight).toBe('ab\n')
  expect(undoneTwice.contentRight).toBe('ab')
  expect(undoneTwice.rightEditor).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 0 })
})

test('historyUndo and historyRedo input events use the diff view history', (): void => {
  const typed = type(createState('', 0), 'one two')

  const undone = handleBeforeInput(typed, 'historyUndo', null)
  expect(undone.contentRight).toBe('one')
  expect(handleBeforeInput(undone, 'historyRedo', null).contentRight).toBe('one two')
})

test('undo ignores a history recorded for different content', (): void => {
  const typed = type(createState('', 0), 'one two')
  const reloaded = { ...typed, contentRight: 'reloaded from disk' }

  expect(undo(reloaded)).toBe(reloaded)
})

test('undo returns the state when there is nothing to undo', (): void => {
  const state = createState('alpha', 0)

  expect(undo(state)).toBe(state)
  expect(redo(state)).toBe(state)
})

test('clicking at the same position starts a new undo stop', (): void => {
  const clicked = setCursorPosition({ ...type(createState('', 0), 'abc'), inputValue: '' }, 3, 0)
  const typed = type(clicked, 'def')

  expect(undo(typed).contentRight).toBe('abc')
})
