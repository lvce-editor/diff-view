import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../src/parts/ApplyEditInput/ApplyEditInput.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { deleteRight } from '../src/parts/DeleteRight/DeleteRight.ts'
import { isEqual as isCssEqual } from '../src/parts/DiffCss/DiffCss.ts'
import { isEqual as isItemsEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { getCursorDom } from '../src/parts/GetCursorDom/GetCursorDom.ts'
import { handleClickRightSide } from '../src/parts/HandleClickRightSide/HandleClickRightSide.ts'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'
import { moveCursorDown, moveCursorLeft, moveCursorRight, moveCursorToEndOfLine } from '../src/parts/MoveCursor/MoveCursor.ts'
import { addCursorAbove, addCursorBelow, removeSecondaryCursors, toggleCursorAt } from '../src/parts/MultiCursor/MultiCursor.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { setCursorPosition } from '../src/parts/SetCursorPosition/SetCursorPosition.ts'
import { redo, undo } from '../src/parts/Undo/Undo.ts'

const createState = (contentRight: string, cursorColumnIndex = 0, cursorRowIndex = 0): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: contentRight,
    contentRight,
    maxInputLines: 100,
    rightEditor: {
      cursorColumnIndex,
      cursorRowIndex,
    },
    savedContentRight: contentRight,
    totalLineCountRight: contentRight.split('\n').length,
  }
}

const cursor = (cursorColumnIndex: number, cursorRowIndex: number): { cursorColumnIndex: number; cursorRowIndex: number } => {
  return { cursorColumnIndex, cursorRowIndex }
}

test('addCursorBelow adds a cursor on the next line in the same column', (): void => {
  const state = createState('alpha\nbeta\ngamma', 2, 0)

  const result = addCursorBelow(state)

  expect(result.rightEditor).toStrictEqual(cursor(2, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(2, 1)])
})

test('addCursorBelow twice adds cursors on the next two lines', (): void => {
  const state = createState('alpha\nbeta\ngamma\ndelta')

  const result = addCursorBelow(addCursorBelow(state))

  expect(result.secondaryCursorsRight).toStrictEqual([cursor(0, 1), cursor(0, 2)])
})

test('addCursorBelow keeps the column of the primary cursor across short lines', (): void => {
  const state = createState('abcdef\nab\nabcdef', 5, 0)

  const result = addCursorBelow(addCursorBelow(state))

  expect(result.secondaryCursorsRight).toStrictEqual([cursor(2, 1), cursor(5, 2)])
})

test('addCursorBelow does nothing on the last line', (): void => {
  const state = createState('alpha\nbeta', 0, 1)

  expect(addCursorBelow(state)).toBe(state)
})

test('addCursorBelow does nothing in inline mode', (): void => {
  const state: DiffViewState = { ...createState('alpha\nbeta'), diffMode: 'inline' }

  expect(addCursorBelow(state)).toBe(state)
})

test('addCursorBelow resets the typing buffer', (): void => {
  const state: DiffViewState = { ...createState('alpha\nbeta'), inputSource: 1, inputValue: 'x' }

  const result = addCursorBelow(state)

  expect(result.inputValue).toBe('')
  expect(result.inputSource).toBe(0)
})

test('addCursorAbove adds a cursor on the line above the highest cursor', (): void => {
  const state = createState('alpha\nbeta\ngamma', 1, 2)

  const result = addCursorAbove(addCursorAbove(state))

  expect(result.secondaryCursorsRight).toStrictEqual([cursor(1, 0), cursor(1, 1)])
  expect(addCursorAbove(result)).toBe(result)
})

test('toggleCursorAt adds a cursor and makes it the primary cursor', (): void => {
  const state = createState('alpha\nbeta\ngamma', 1, 0)

  const result = toggleCursorAt(state, cursor(3, 2))

  expect(result.rightEditor).toStrictEqual(cursor(3, 2))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(1, 0)])
})

test('toggleCursorAt removes an existing secondary cursor', (): void => {
  const state: DiffViewState = { ...createState('alpha\nbeta\ngamma', 1, 0), secondaryCursorsRight: [cursor(2, 1), cursor(2, 2)] }

  const result = toggleCursorAt(state, cursor(2, 1))

  expect(result.rightEditor).toStrictEqual(cursor(1, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(2, 2)])
})

test('toggleCursorAt on the primary cursor removes it when there are other cursors', (): void => {
  const state: DiffViewState = { ...createState('alpha\nbeta\ngamma', 1, 0), secondaryCursorsRight: [cursor(2, 1), cursor(2, 2)] }

  const result = toggleCursorAt(state, cursor(1, 0))

  expect(result.rightEditor).toStrictEqual(cursor(2, 2))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(2, 1)])
})

test('toggleCursorAt on the only cursor keeps it', (): void => {
  const state = createState('alpha', 1, 0)

  expect(toggleCursorAt(state, cursor(1, 0))).toBe(state)
})

test('removeSecondaryCursors keeps only the primary cursor', (): void => {
  const state: DiffViewState = { ...createState('alpha\nbeta', 1, 0), secondaryCursorsRight: [cursor(1, 1)] }

  const result = removeSecondaryCursors(state)

  expect(result.rightEditor).toStrictEqual(cursor(1, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([])
  expect(removeSecondaryCursors(result)).toBe(result)
})

test('typing inserts the text at every cursor', (): void => {
  const state = addCursorBelow(addCursorBelow(createState('alpha\nbeta\ngamma\ndelta')))

  const afterSlash = applyEditInput(state, '/')
  const afterSlashSlash = applyEditInput(afterSlash, '//')
  const result = applyEditInput(afterSlashSlash, '// ')

  expect(result.contentRight).toBe('// alpha\n// beta\n// gamma\ndelta')
  expect(result.rightEditor).toStrictEqual(cursor(3, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(3, 1), cursor(3, 2)])
  expect(result.inputValue).toBe('// ')
  expect(result.modified).toBe(true)
})

test('typing on several cursors in one line inserts at each of them', (): void => {
  const state: DiffViewState = { ...createState('ab', 0, 0), secondaryCursorsRight: [cursor(1, 0), cursor(2, 0)] }

  const result = applyEditInput(state, '-')

  expect(result.contentRight).toBe('-a-b-')
  expect(result.rightEditor).toStrictEqual(cursor(1, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(3, 0), cursor(5, 0)])
})

test('insertLineBreak breaks the line at every cursor', (): void => {
  const state: DiffViewState = { ...createState('ab\ncd', 1, 0), secondaryCursorsRight: [cursor(1, 1)] }

  const result = insertLineBreak(state)

  expect(result.contentRight).toBe('a\nb\nc\nd')
  expect(result.rightEditor).toStrictEqual(cursor(0, 1))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(0, 3)])
})

test('deleteLeft deletes the character before every cursor', (): void => {
  const state: DiffViewState = { ...createState('// a\n// b', 3, 0), secondaryCursorsRight: [cursor(3, 1)] }

  const result = deleteLeft(state)

  expect(result.contentRight).toBe('//a\n//b')
  expect(result.rightEditor).toStrictEqual(cursor(2, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(2, 1)])
})

test('deleteLeft undoes the text typed at every cursor', (): void => {
  const typed = applyEditInput(addCursorBelow(createState('a\nb')), 'xy')

  const result = deleteLeft(typed)

  expect(result.contentRight).toBe('xa\nxb')
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(1, 1)])
})

test('deleteLeft at the start of the document only deletes for the other cursors', (): void => {
  const state: DiffViewState = { ...createState('ab\ncd', 0, 0), secondaryCursorsRight: [cursor(1, 1)] }

  const result = deleteLeft(state)

  expect(result.contentRight).toBe('ab\nd')
  expect(result.rightEditor).toStrictEqual(cursor(0, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(0, 1)])
})

test('deleteRight deletes the character after every cursor', (): void => {
  const state: DiffViewState = { ...createState('xa\nxb', 0, 0), secondaryCursorsRight: [cursor(0, 1)] }

  const result = deleteRight(state)

  expect(result.contentRight).toBe('a\nb')
  expect(result.rightEditor).toStrictEqual(cursor(0, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(0, 1)])
})

test('deleteRight at the end of the document returns the same state', (): void => {
  const state: DiffViewState = { ...createState('a\nb', 1, 1), secondaryCursorsRight: [cursor(1, 0)] }

  // The secondary cursor deletes the line break, the primary cursor has nothing to delete.
  expect(deleteRight(state).contentRight).toBe('ab')
  const atEnd: DiffViewState = { ...createState('ab', 2, 0), secondaryCursorsRight: [] }
  expect(deleteRight(atEnd)).toBe(atEnd)
})

test('moving the cursors moves every cursor', (): void => {
  const state: DiffViewState = { ...createState('abc\ndef\nghi', 1, 0), secondaryCursorsRight: [cursor(1, 1)] }

  const right = moveCursorRight(state)
  expect(right.rightEditor).toStrictEqual(cursor(2, 0))
  expect(right.secondaryCursorsRight).toStrictEqual([cursor(2, 1)])

  const end = moveCursorToEndOfLine(right)
  expect(end.rightEditor).toStrictEqual(cursor(3, 0))
  expect(end.secondaryCursorsRight).toStrictEqual([cursor(3, 1)])

  const left = moveCursorLeft(end)
  expect(left.rightEditor).toStrictEqual(cursor(2, 0))
  expect(left.secondaryCursorsRight).toStrictEqual([cursor(2, 1)])
})

test('cursors that move to the same position merge', (): void => {
  const state: DiffViewState = { ...createState('abc\ndef', 1, 0), secondaryCursorsRight: [cursor(1, 1)] }

  const result = moveCursorDown(state)

  expect(result.rightEditor).toStrictEqual(cursor(1, 1))
  expect(result.secondaryCursorsRight).toStrictEqual([])
})

test('alt click adds a cursor', (): void => {
  const state = createState('zero\none\ntwo')

  // x 49 is column 0 behind the default gutter, y 20 is line 1.
  const result = handleClickRightSide(state, 49, 20, 'EditorRow', true)

  expect(result.rightEditor).toStrictEqual(cursor(0, 1))
  expect(result.secondaryCursorsRight).toStrictEqual([cursor(0, 0)])
})

test('a click without alt keeps only one cursor', (): void => {
  const state: DiffViewState = { ...createState('zero\none\ntwo'), secondaryCursorsRight: [cursor(0, 2)] }

  const result = handleClickRightSide(state, 49, 20, 'EditorRow', false)

  expect(result.rightEditor).toStrictEqual(cursor(0, 1))
  expect(result.secondaryCursorsRight).toStrictEqual([])
})

test('setCursorPosition removes secondary cursors', (): void => {
  const state: DiffViewState = { ...createState('zero\none'), secondaryCursorsRight: [cursor(0, 1)] }

  expect(setCursorPosition(state, 1, 0).secondaryCursorsRight).toStrictEqual([])
})

test('getCursorDom renders one caret per cursor', (): void => {
  const dom = getCursorDom(2)

  expect(dom).toHaveLength(4)
  expect(dom[0].childCount).toBe(3)
  expect(dom[1].className).toBe('EditorCursor EditorCursorRight')
  expect(dom[2].className).toBe('EditorCursor EditorCursorRight EditorCursorSecondary EditorCursorSecondary-0')
  expect(dom[3].className).toBe('EditorCursor EditorCursorRight EditorCursorSecondary EditorCursorSecondary-1')
})

test('renderCss positions secondary cursors', (): void => {
  const oldState = createState('alpha\nbeta\ngamma')
  const newState: DiffViewState = {
    ...oldState,
    gutterWidthVariable: 18,
    rightWidth: 800,
    secondaryCursorsRight: [cursor(3, 2)],
    width: 1600,
  }

  const css = renderCss(oldState, newState)[2]

  expect(css).toContain(
    '.DiffEditor .DiffEditorContentRight .EditorCursorRight.EditorCursorSecondary-0 {\n  --CursorLeft: 85px;\n  --CursorTop: 40px;\n  display: block;\n}',
  )
})

test('the dom and css are rendered again when cursors are added or moved', (): void => {
  const state = createState('alpha\nbeta\ngamma')
  const added = addCursorBelow(state)
  const moved = moveCursorRight(added)

  expect(isItemsEqual(state, added)).toBe(false)
  expect(isCssEqual(state, added)).toBe(false)
  expect(isItemsEqual(added, moved)).toBe(true)
  expect(isCssEqual(added, moved)).toBe(false)
  expect(isCssEqual(moved, { ...moved, secondaryCursorsRight: [...moved.secondaryCursorsRight] })).toBe(true)
})

test('undo after typing at several cursors restores the content and one cursor', (): void => {
  const state = addCursorBelow(addCursorBelow(createState('alpha\nbeta\ngamma\ndelta')))
  const typed = applyEditInput(applyEditInput(applyEditInput(state, '/'), '//'), '// ')

  let result = typed
  for (let i = 0; i < 3; i++) {
    result = undo(result)
  }

  expect(result.contentRight).toBe('alpha\nbeta\ngamma\ndelta')
  expect(result.rightEditor).toStrictEqual(cursor(0, 0))
  expect(result.secondaryCursorsRight).toStrictEqual([])
  expect(redo(result).contentRight).toBe('/alpha\n/beta\n/gamma\ndelta')
})

test('adding a cursor starts a new undo stop', (): void => {
  const typed = applyEditInput(createState('alpha\nbeta'), 'x')

  const result = addCursorBelow(typed)

  expect(typed.undoHistory.lastEditType).not.toBe(0)
  expect(result.undoHistory.lastEditType).toBe(0)
})
