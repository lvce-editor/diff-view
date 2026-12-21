import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import {
  cursorBottom,
  cursorBottomSelect,
  cursorPageDown,
  cursorPageDownSelect,
  cursorPageUp,
  cursorPageUpSelect,
  cursorTop,
  cursorTopSelect,
} from '../src/parts/CursorPageNavigation/CursorPageNavigation.ts'
import { deleteLeft } from '../src/parts/DeleteLeft/DeleteLeft.ts'
import { deleteRight } from '../src/parts/DeleteRight/DeleteRight.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { moveCursorLeft } from '../src/parts/MoveCursor/MoveCursor.ts'
import { getSelectionRight } from '../src/parts/SelectionRight/SelectionRight.ts'
import { setCursorPosition } from '../src/parts/SetCursorPosition/SetCursorPosition.ts'
import { undo } from '../src/parts/Undo/Undo.ts'

const lineCount = 500
const itemHeight = 20
const height = 400
// 20 fully visible rows minus two, like VS Code.
const pageSize = 18
const finalDeltaY = lineCount * itemHeight - height

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  const content = Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`).join('\n')
  return {
    ...createDefaultState(),
    contentLeft: content,
    contentRight: content,
    height,
    itemHeight,
    maxLineY: 20,
    minLineY: 0,
    savedContentRight: content,
    scrollBarActive: true,
    totalLineCount: lineCount,
    totalLineCountLeft: lineCount,
    totalLineCountRight: lineCount,
    ...overrides,
  }
}

const createScrolledState = (deltaY: number, cursorRowIndex: number, cursorColumnIndex = 0): DiffViewState => {
  const minLineY = Math.floor(deltaY / itemHeight)
  return createState({
    deltaY,
    maxLineY: minLineY + 20,
    minLineY,
    rightEditor: { cursorColumnIndex, cursorRowIndex },
  })
}

test('cursorBottom moves to the end of the last line and scrolls it into view', (): void => {
  const result = cursorBottom(createState({ rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 3 } }))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 'line 500'.length, cursorRowIndex: 499 })
  expect(result.deltaY).toBe(finalDeltaY)
  expect(result.minLineY).toBe(480)
  expect(result.selectionAnchorRight).toBeUndefined()
})

test('cursorTop moves to the start of the first line and scrolls to the top', (): void => {
  const result = cursorTop(createScrolledState(finalDeltaY, 499, 8))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(result.deltaY).toBe(0)
  expect(result.minLineY).toBe(0)
})

test('cursorPageDown moves the cursor and the view down by a page and keeps the column', (): void => {
  const result = cursorPageDown(createState({ rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 } }))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: pageSize })
  expect(result.deltaY).toBe(pageSize * itemHeight)
  expect(result.minLineY).toBe(pageSize)
  expect(result.visibleLinesRight[0].lineNumber).toBe(pageSize + 1)
})

test('cursorPageUp moves the cursor and the view up by a page', (): void => {
  const result = cursorPageUp(createScrolledState(400, 30, 2))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 30 - pageSize })
  expect(result.deltaY).toBe(400 - pageSize * itemHeight)
})

test('cursorPageUp on the first page goes to the start of the first line', (): void => {
  const result = cursorPageUp(createState({ rightEditor: { cursorColumnIndex: 4, cursorRowIndex: 5 } }))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(result.deltaY).toBe(0)
})

test('cursorPageDown on the last page goes to the end of the last line', (): void => {
  const result = cursorPageDown(createScrolledState(finalDeltaY, 495, 1))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 'line 500'.length, cursorRowIndex: 499 })
  expect(result.deltaY).toBe(finalDeltaY)
})

test('cursorPageDown reveals a cursor that was scrolled out of view', (): void => {
  // The cursor is on line 1 while the view shows lines 201 to 220.
  const result = cursorPageDown(createScrolledState(4000, 0))

  expect(result.rightEditor.cursorRowIndex).toBe(pageSize)
  expect(result.deltaY).toBe(pageSize * itemHeight)
})

test('cursorBottom without a scroll bar only moves the cursor', (): void => {
  const state = createState({
    contentRight: 'alpha\nbeta',
    maxLineY: 2,
    scrollBarActive: false,
    totalLineCount: 2,
    totalLineCountRight: 2,
  })

  const result = cursorBottom(state)

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 4, cursorRowIndex: 1 })
  expect(result.deltaY).toBe(0)
})

test('navigation keeps a single cursor and clears the typing buffer', (): void => {
  const state = createState({
    inputValue: 'abc',
    rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 1 },
    secondaryCursorsRight: [{ cursorColumnIndex: 0, cursorRowIndex: 2 }],
  })

  const result = cursorTop(state)

  expect(result.secondaryCursorsRight).toStrictEqual([])
  expect(result.inputValue).toBe('')
})

test('navigation does nothing when the modified side is not text', (): void => {
  const state = createState({ renderModeRight: 'image' })

  expect(cursorBottom(state)).toBe(state)
})

test('cursorPageDownSelect selects from the cursor and extends the selection on repeat', (): void => {
  const state = createState({ rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 1 } })

  const first = cursorPageDownSelect(state)
  expect(first.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  expect(getSelectionRight(first)).toStrictEqual({
    end: { cursorColumnIndex: 2, cursorRowIndex: 1 + pageSize },
    start: { cursorColumnIndex: 2, cursorRowIndex: 1 },
  })

  const second = cursorPageDownSelect(first)
  expect(second.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  expect(second.rightEditor.cursorRowIndex).toBe(1 + 2 * pageSize)
})

test('cursorPageUpSelect selects upwards from the cursor', (): void => {
  const result = cursorPageUpSelect(createScrolledState(400, 30, 2))

  expect(getSelectionRight(result)).toStrictEqual({
    end: { cursorColumnIndex: 2, cursorRowIndex: 30 },
    start: { cursorColumnIndex: 2, cursorRowIndex: 30 - pageSize },
  })
})

test('cursorTopSelect and cursorBottomSelect select to the start and the end of the document', (): void => {
  const state = createState({ rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 10 } })

  expect(getSelectionRight(cursorTopSelect(state))).toStrictEqual({
    end: { cursorColumnIndex: 3, cursorRowIndex: 10 },
    start: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  })
  expect(getSelectionRight(cursorBottomSelect(state))).toStrictEqual({
    end: { cursorColumnIndex: 'line 500'.length, cursorRowIndex: 499 },
    start: { cursorColumnIndex: 3, cursorRowIndex: 10 },
  })
})

test('moving back to the anchor leaves an empty selection', (): void => {
  const state = createState({ rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } })

  const result = cursorTopSelect(cursorBottomSelect(state))

  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(getSelectionRight(result)).toBeUndefined()
})

test('navigation without Shift, arrow keys and clicks end the selection', (): void => {
  const selected = cursorPageDownSelect(createState({ rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 1 } }))

  expect(cursorPageUp(selected).selectionAnchorRight).toBeUndefined()
  expect(moveCursorLeft(selected).selectionAnchorRight).toBeUndefined()
  expect(setCursorPosition(selected, 0, 0).selectionAnchorRight).toBeUndefined()
})

test('selection keys in inline mode select on the modified side', (): void => {
  const result = cursorBottomSelect(createState({ diffMode: 'inline' }))

  expect(result.rightEditor.cursorRowIndex).toBe(499)
  expect(result.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
})

const createSmallState = (cursorRowIndex: number, cursorColumnIndex: number): DiffViewState => {
  return createState({
    contentRight: 'alpha\nbeta\ngamma',
    maxLineY: 3,
    rightEditor: { cursorColumnIndex, cursorRowIndex },
    savedContentRight: 'alpha\nbeta\ngamma',
    scrollBarActive: false,
    totalLineCount: 3,
    totalLineCountRight: 3,
  })
}

test('deleteLeft removes the selected text', (): void => {
  const selected = cursorBottomSelect(createSmallState(0, 2))

  const result = deleteLeft(selected)

  expect(result.contentRight).toBe('al')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 0 })
  expect(result.selectionAnchorRight).toBeUndefined()
  expect(result.modified).toBe(true)
})

test('deleteRight removes the selected text', (): void => {
  const selected = cursorTopSelect(createSmallState(1, 2))

  const result = deleteRight(selected)

  expect(result.contentRight).toBe('ta\ngamma')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
})

test('typing replaces the selected text', (): void => {
  const selected = cursorBottomSelect(createSmallState(1, 1))

  const result = handleBeforeInput(selected, 'insertText', 'X')

  expect(result.contentRight).toBe('alpha\nbX')
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  expect(result.selectionAnchorRight).toBeUndefined()

  const typedMore = handleBeforeInput(result, 'insertText', 'Y')
  expect(typedMore.contentRight).toBe('alpha\nbXY')
})

test('undo after deleting a selection restores the text', (): void => {
  const selected = cursorBottomSelect(createSmallState(0, 2))

  const result = undo(deleteLeft(selected))

  expect(result.contentRight).toBe('alpha\nbeta\ngamma')
})

test('a selection with several cursors is ignored by edits', (): void => {
  const state = {
    ...createSmallState(0, 0),
    secondaryCursorsRight: [{ cursorColumnIndex: 0, cursorRowIndex: 1 }],
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 2 },
  }

  expect(getSelectionRight(state)).toBeUndefined()
  // Each cursor deletes the first character of its line.
  expect(deleteRight(state).contentRight).toBe('lpha\neta\ngamma') // cspell:disable-line
})
