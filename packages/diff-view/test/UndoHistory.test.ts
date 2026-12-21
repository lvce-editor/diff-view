import { expect, test } from '@jest/globals'
import * as EditType from '../src/parts/EditType/EditType.ts'
import {
  applyChanges,
  emptyUndoHistory,
  endUndoStop,
  getTextChange,
  recordEdit,
  revertChanges,
  shouldPushUndoStop,
} from '../src/parts/UndoHistory/UndoHistory.ts'

const cursor = (cursorColumnIndex: number): { cursorColumnIndex: number; cursorRowIndex: number } => ({
  cursorColumnIndex,
  cursorRowIndex: 0,
})

test('getTextChange returns undefined for equal content', (): void => {
  expect(getTextChange('abc', 'abc')).toBeUndefined()
})

test('getTextChange finds an insertion, a deletion and a replacement', (): void => {
  expect(getTextChange('ac', 'abc')).toStrictEqual({ deleted: '', inserted: 'b', start: 1 })
  expect(getTextChange('abc', 'ac')).toStrictEqual({ deleted: 'b', inserted: '', start: 1 })
  expect(getTextChange('a\nb\nc', 'a\nX\nc')).toStrictEqual({ deleted: 'b', inserted: 'X', start: 2 })
})

test('getTextChange does not overlap prefix and suffix for repeated characters', (): void => {
  const change = getTextChange('aa', 'aaa')
  expect(change).toStrictEqual({ deleted: '', inserted: 'a', start: 2 })
})

test('applyChanges and revertChanges are inverse', (): void => {
  const changes = [
    { deleted: '', inserted: 'hello', start: 0 },
    { deleted: 'l', inserted: 'L', start: 2 },
    { deleted: '', inserted: '!', start: 5 },
  ]
  const after = applyChanges('', changes)
  expect(after).toBe('heLlo!')
  expect(revertChanges(after, changes)).toBe('')
})

test('shouldPushUndoStop follows VS Code typing groups', (): void => {
  expect(shouldPushUndoStop(EditType.None, EditType.TypingOther)).toBe(true)
  expect(shouldPushUndoStop(EditType.TypingOther, EditType.TypingOther)).toBe(false)
  expect(shouldPushUndoStop(EditType.TypingOther, EditType.TypingFirstSpace)).toBe(true)
  expect(shouldPushUndoStop(EditType.TypingFirstSpace, EditType.TypingOther)).toBe(false)
  expect(shouldPushUndoStop(EditType.TypingFirstSpace, EditType.TypingConsecutiveSpace)).toBe(false)
  expect(shouldPushUndoStop(EditType.TypingConsecutiveSpace, EditType.TypingOther)).toBe(true)
  expect(shouldPushUndoStop(EditType.TypingOther, EditType.DeletingLeft)).toBe(true)
  expect(shouldPushUndoStop(EditType.DeletingLeft, EditType.DeletingLeft)).toBe(false)
  expect(shouldPushUndoStop(EditType.DeletingLeft, EditType.TypingOther)).toBe(true)
  expect(shouldPushUndoStop(EditType.DeletingLeft, EditType.DeletingRight)).toBe(true)
  expect(shouldPushUndoStop(EditType.Other, EditType.Other)).toBe(true)
})

test('recordEdit merges typing into one change per word', (): void => {
  let history = recordEdit(emptyUndoHistory, '', 'a', cursor(0), cursor(1))
  history = recordEdit(history, 'a', 'ab', cursor(1), cursor(2))
  history = recordEdit(history, 'ab', 'ab ', cursor(2), cursor(3))
  history = recordEdit(history, 'ab ', 'ab c', cursor(3), cursor(4))

  expect(history.undoStack).toStrictEqual([
    { changes: [{ deleted: '', inserted: 'ab', start: 0 }], cursorAfter: cursor(2), cursorBefore: cursor(0) },
    { changes: [{ deleted: '', inserted: ' c', start: 2 }], cursorAfter: cursor(4), cursorBefore: cursor(2) },
  ])
  expect(history.content).toBe('ab c')
})

test('recordEdit discards a history recorded for different content', (): void => {
  const history = recordEdit(emptyUndoHistory, '', 'a', cursor(0), cursor(1))

  const result = recordEdit(history, 'reloaded', 'reloaded!', cursor(8), cursor(9))

  expect(result.undoStack).toStrictEqual([{ changes: [{ deleted: '', inserted: '!', start: 8 }], cursorAfter: cursor(9), cursorBefore: cursor(8) }])
})

test('recordEdit with forceUndoStop keeps the edit separate', (): void => {
  const typed = recordEdit(emptyUndoHistory, '', 'a', cursor(0), cursor(1))

  const result = recordEdit(typed, 'a', 'ab', cursor(1), cursor(1), true)

  expect(result.undoStack).toHaveLength(2)
  expect(result.lastEditType).toBe(EditType.Other)
})

test('recordEdit returns the same history when nothing changed', (): void => {
  expect(recordEdit(emptyUndoHistory, 'a', 'a', cursor(0), cursor(0))).toBe(emptyUndoHistory)
})

test('endUndoStop makes the next edit start a new undo stop', (): void => {
  const typed = recordEdit(emptyUndoHistory, '', 'a', cursor(0), cursor(1))
  const ended = endUndoStop(typed)

  expect(ended.lastEditType).toBe(EditType.None)
  expect(endUndoStop(ended)).toBe(ended)
  expect(recordEdit(ended, 'a', 'ab', cursor(1), cursor(2)).undoStack).toHaveLength(2)
})

test('getTextChange finds a change in content longer than one comparison chunk', (): void => {
  const start = 'a'.repeat(5000)
  const end = 'b'.repeat(5000)
  expect(getTextChange(`${start}x${end}`, `${start}yz${end}`)).toStrictEqual({ deleted: 'x', inserted: 'yz', start: 5000 })
  expect(getTextChange(`${start}${end}`, `${start}${end}!`)).toStrictEqual({ deleted: '', inserted: '!', start: 10_000 })
  expect(getTextChange(`!${start}${end}`, `${start}${end}`)).toStrictEqual({ deleted: '!', inserted: '', start: 0 })
})

test('getTextChange does not split a surrogate pair whose second half changed', (): void => {
  expect(getTextChange('a😀b', 'a😁b')).toStrictEqual({ deleted: '😀', inserted: '😁', start: 1 })
})
