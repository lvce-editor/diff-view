import * as EditType from '../EditType/EditType.ts'

export interface CursorPosition {
  readonly cursorColumnIndex: number
  readonly cursorRowIndex: number
}

/**
Replaces `deleted` at offset `start` of the modified side with `inserted`.
*/
export interface TextChange {
  readonly deleted: string
  readonly inserted: string
  readonly start: number
}

/**
One undo stop: the changes undone by a single Ctrl+Z, in the order they were made.
*/
interface UndoGroup {
  readonly changes: readonly TextChange[]
  readonly cursorAfter: CursorPosition
  readonly cursorBefore: CursorPosition
}

export interface UndoHistory {
  // The modified side the stacks apply to. When the content changed some other way
  // (reload, swap sides), the history no longer matches and is discarded.
  readonly content: string
  readonly lastEditType: number
  readonly redoStack: readonly UndoGroup[]
  readonly undoStack: readonly UndoGroup[]
}

export const emptyUndoHistory: UndoHistory = {
  content: '',
  lastEditType: EditType.None,
  redoStack: [],
  undoStack: [],
}

// Large files are compared in chunks first, which the engine compares natively, then character by character.
const ChunkSize = 1024

// A code point above this takes two UTF-16 code units (a surrogate pair).
const MaxSingleUnitCodePoint = 0xff_ff

const startsSurrogatePair = (text: string, index: number): boolean => {
  return (text.codePointAt(index) ?? 0) > MaxSingleUnitCodePoint
}

const getCommonPrefixLength = (before: string, after: string): number => {
  const max = Math.min(before.length, after.length)
  let prefix = 0
  while (prefix + ChunkSize <= max && before.slice(prefix, prefix + ChunkSize) === after.slice(prefix, prefix + ChunkSize)) {
    prefix += ChunkSize
  }
  while (prefix < max && before.codePointAt(prefix) === after.codePointAt(prefix)) {
    prefix++
  }
  // A chunk can end inside a surrogate pair whose second half differs. Like comparing code points, do not split it.
  if (prefix > 0 && (startsSurrogatePair(before, prefix - 1) || startsSurrogatePair(after, prefix - 1))) {
    prefix--
  }
  return prefix
}

const getCommonSuffixLength = (before: string, after: string, maxSuffix: number): number => {
  let suffix = 0
  while (
    suffix + ChunkSize <= maxSuffix &&
    before.slice(before.length - suffix - ChunkSize, before.length - suffix) === after.slice(after.length - suffix - ChunkSize, after.length - suffix)
  ) {
    suffix += ChunkSize
  }
  while (suffix < maxSuffix && before.codePointAt(before.length - 1 - suffix) === after.codePointAt(after.length - 1 - suffix)) {
    suffix++
  }
  return suffix
}

/**
Returns the single change that turns `before` into `after`, or undefined when they are equal.
*/
export const getTextChange = (before: string, after: string): TextChange | undefined => {
  if (before === after) {
    return undefined
  }
  const prefix = getCommonPrefixLength(before, after)
  const suffix = getCommonSuffixLength(before, after, Math.min(before.length, after.length) - prefix)
  return {
    deleted: before.slice(prefix, before.length - suffix),
    inserted: after.slice(prefix, after.length - suffix),
    start: prefix,
  }
}

const isBefore = (a: CursorPosition, b: CursorPosition): boolean => {
  return a.cursorRowIndex < b.cursorRowIndex || (a.cursorRowIndex === b.cursorRowIndex && a.cursorColumnIndex < b.cursorColumnIndex)
}

const isSameCursor = (a: CursorPosition, b: CursorPosition): boolean => {
  return a.cursorRowIndex === b.cursorRowIndex && a.cursorColumnIndex === b.cursorColumnIndex
}

const isSpaceType = (editType: number): boolean => {
  return editType === EditType.TypingFirstSpace || editType === EditType.TypingConsecutiveSpace
}

const isTypingType = (editType: number): boolean => {
  return editType === EditType.TypingOther || isSpaceType(editType)
}

const getEditType = (change: TextChange, previousEditType: number, cursorBefore: CursorPosition, cursorAfter: CursorPosition): number => {
  const { deleted, inserted } = change
  if (deleted && !inserted) {
    return isBefore(cursorAfter, cursorBefore) ? EditType.DeletingLeft : EditType.DeletingRight
  }
  if (!deleted && inserted === ' ') {
    return isSpaceType(previousEditType) ? EditType.TypingConsecutiveSpace : EditType.TypingFirstSpace
  }
  if (!deleted && !inserted.includes('\n')) {
    return EditType.TypingOther
  }
  return EditType.Other
}

const normalizeEditType = (editType: number): number => {
  return isSpaceType(editType) ? EditType.TypingFirstSpace : editType
}

/**
Like VS Code: consecutive typing stays in one undo stop until a space follows a word
(`abc |d` keeps going, `abc  |d` starts a new stop), and switching between typing and
deleting, line breaks and other edits start a new stop.
*/
export const shouldPushUndoStop = (previousEditType: number, editType: number): boolean => {
  if (previousEditType === EditType.None || previousEditType === EditType.Other || editType === EditType.Other) {
    return true
  }
  if (isTypingType(previousEditType) && !isTypingType(editType)) {
    return true
  }
  if (previousEditType === EditType.TypingFirstSpace) {
    return false
  }
  return normalizeEditType(previousEditType) !== normalizeEditType(editType)
}

// Merges a change into the previous change of the same undo stop when they touch, so typing a word
// is stored as one insertion instead of one change per character.
const appendChange = (changes: readonly TextChange[], change: TextChange): readonly TextChange[] => {
  const last = changes.at(-1)
  if (!last) {
    return [change]
  }
  if (!change.deleted && change.start === last.start + last.inserted.length) {
    return [...changes.slice(0, -1), { ...last, inserted: last.inserted + change.inserted }]
  }
  if (!change.inserted && !last.inserted && change.start + change.deleted.length === last.start) {
    return [...changes.slice(0, -1), { deleted: change.deleted + last.deleted, inserted: '', start: change.start }]
  }
  if (!change.inserted && !last.inserted && change.start === last.start) {
    return [...changes.slice(0, -1), { ...last, deleted: last.deleted + change.deleted }]
  }
  return [...changes, change]
}

/**
Records the edit from `contentBefore` to `contentAfter` and returns the new history.
A new undo stop starts after a cursor move, after undo/redo and whenever shouldPushUndoStop says so.
*/
export const recordEdit = (
  history: UndoHistory,
  contentBefore: string,
  contentAfter: string,
  cursorBefore: CursorPosition,
  cursorAfter: CursorPosition,
  forceUndoStop = false,
): UndoHistory => {
  const change = getTextChange(contentBefore, contentAfter)
  if (!change) {
    return history
  }
  const base = history.content === contentBefore ? history : emptyUndoHistory
  const editType = forceUndoStop ? EditType.Other : getEditType(change, base.lastEditType, cursorBefore, cursorAfter)
  const top = base.undoStack.at(-1)
  const before = { cursorColumnIndex: cursorBefore.cursorColumnIndex, cursorRowIndex: cursorBefore.cursorRowIndex }
  const after = { cursorColumnIndex: cursorAfter.cursorColumnIndex, cursorRowIndex: cursorAfter.cursorRowIndex }
  const undoStack =
    top && isSameCursor(top.cursorAfter, cursorBefore) && !shouldPushUndoStop(base.lastEditType, editType)
      ? [...base.undoStack.slice(0, -1), { ...top, changes: appendChange(top.changes, change), cursorAfter: after }]
      : [...base.undoStack, { changes: [change], cursorAfter: after, cursorBefore: before }]
  return {
    content: contentAfter,
    lastEditType: editType,
    redoStack: [],
    undoStack,
  }
}

/**
Ends the current undo stop, for example after the cursor moved: the next edit starts a new one.
*/
export const endUndoStop = (history: UndoHistory): UndoHistory => {
  if (history.lastEditType === EditType.None) {
    return history
  }
  return { ...history, lastEditType: EditType.None }
}

export const applyChanges = (content: string, changes: readonly TextChange[]): string => {
  let result = content
  for (const { deleted, inserted, start } of changes) {
    result = result.slice(0, start) + inserted + result.slice(start + deleted.length)
  }
  return result
}

export const revertChanges = (content: string, changes: readonly TextChange[]): string => {
  let result = content
  for (const { deleted, inserted, start } of changes.toReversed()) {
    result = result.slice(0, start) + deleted + result.slice(start + inserted.length)
  }
  return result
}
