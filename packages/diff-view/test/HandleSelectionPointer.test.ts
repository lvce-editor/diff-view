import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { HunkMarginWidth } from '../src/parts/GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getSelectedText } from '../src/parts/GetSelectedText/GetSelectedText.ts'
import { handleClickLeftSide } from '../src/parts/HandleClickLeftSide/HandleClickLeftSide.ts'
import { handleClickRightSide } from '../src/parts/HandleClickRightSide/HandleClickRightSide.ts'
import { handleSelectionPointerMove, handleSelectionPointerUp } from '../src/parts/HandleSelectionPointer/HandleSelectionPointer.ts'

// Gutter (9 + 28) plus the row padding of 12; characters are 9px wide and rows 20px high.
const leftTextLeft = 49
// The text of the modified pane starts after the original pane (300px), the 1px sash and the hunk margin, at the same offset.
const rightTextLeft = 300 + 1 + HunkMarginWidth + 49

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'alpha\n\ngamma',
    contentRight: 'alpha\n\ngamma',
    leftWidth: 300,
    maxLineY: 3,
    rightWidth: 300,
    totalLineCount: 3,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
    width: 600,
    ...overrides,
  }
}

test('dragging over the original side selects its text, empty lines included', (): void => {
  const pressed = handleClickLeftSide(createState(), leftTextLeft + 2 * 9, 5)
  const moved = handleSelectionPointerMove(pressed, leftTextLeft + 3 * 9, 45)
  const released = handleSelectionPointerUp(moved)

  expect(released.selectionAnchorLeft).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 0 })
  expect(released.leftEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: 2 })
  expect(released.selectionDragSide).toBe('')
  expect(released.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
  expect(getSelectedText(released)).toBe('pha\n\ngam')
})

test('dragging over the modified side selects from where the pointer went down', (): void => {
  const state = createState()
  const pressed = handleClickRightSide(state, rightTextLeft + 5 * 9, 45)
  const moved = handleSelectionPointerMove(pressed, rightTextLeft, 5)

  expect(moved.selectionAnchorRight).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 2 })
  expect(moved.rightEditor).toMatchObject({ cursorColumnIndex: 0, cursorRowIndex: 0 })
  expect(getSelectedText(moved)).toBe('alpha\n\ngamma')
})

test('moving back to where the drag started selects nothing', (): void => {
  const pressed = handleClickLeftSide(createState(), leftTextLeft, 5)
  const moved = handleSelectionPointerMove(pressed, leftTextLeft + 2 * 9, 5)
  const back = handleSelectionPointerMove(moved, leftTextLeft, 5)
  const again = handleSelectionPointerMove(back, leftTextLeft + 9, 5)

  expect(back.selectionAnchorLeft).toBeUndefined()
  expect(getSelectedText(back)).toBe('')
  expect(getSelectedText(again)).toBe('a')
})

test('pointer moves without a drag leave the state unchanged', (): void => {
  const state = createState()

  expect(handleSelectionPointerMove(state, 100, 20)).toBe(state)
  expect(handleSelectionPointerUp(state)).toBe(state)
})

test('the secondary button and Alt+Click on the modified side do not start a drag', (): void => {
  const state = createState()
  const secondary = handleClickRightSide(state, rightTextLeft, 5, '', false, 2)
  const altClick = handleClickRightSide(state, rightTextLeft, 5, '', true)

  expect(secondary.selectionDragSide).toBe('')
  expect(altClick.selectionDragSide).toBe('')
})

test('the secondary button inside the selection of the modified side keeps it', (): void => {
  const selectionAnchorRight = { cursorColumnIndex: 0, cursorRowIndex: 0 }
  const state = createState({
    rightEditor: { cursorColumnIndex: 5, cursorRowIndex: 2 },
    selectionAnchorRight,
  })

  const result = handleClickRightSide(state, rightTextLeft + 9, 25, '', false, 2)

  expect(result.selectionAnchorRight).toBe(selectionAnchorRight)
  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorText)
  expect(getSelectedText(result)).toBe('alpha\n\ngamma')
})
