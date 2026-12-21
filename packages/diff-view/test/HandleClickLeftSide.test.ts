import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { handleClickLeftSide } from '../src/parts/HandleClickLeftSide/HandleClickLeftSide.ts'

// Gutter (9 + 28) plus the row padding of 12; characters are 9px wide and rows 20px high.
const textLeft = 49

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'zero\none\ntwo',
    leftWidth: 300,
    maxLineY: 3,
    rightWidth: 300,
    totalLineCountLeft: 3,
    width: 600,
    ...overrides,
  }
}

test('handleClickLeftSide focuses the original side and starts a selection there', (): void => {
  const state = createState({ focusVersion: 4, selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 } })

  const result = handleClickLeftSide(state, textLeft + 2 * 9, 25)

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
  expect(result.focusVersion).toBe(5)
  expect(result.leftEditor).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  expect(result.selectionAnchorLeft).toBeUndefined()
  expect(result.selectionDragSide).toBe('left')
})

test('handleClickLeftSide without coordinates focuses the start of the original side', (): void => {
  const result = handleClickLeftSide(createState())

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
  expect(result.leftEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 0 })
})

test('handleClickLeftSide with the secondary button keeps a selection that contains the position', (): void => {
  const leftEditor = { cursorColumnIndex: 3, cursorRowIndex: 2 }
  const selectionAnchorLeft = { cursorColumnIndex: 0, cursorRowIndex: 0 }
  const state = createState({ leftEditor, selectionAnchorLeft })

  const result = handleClickLeftSide(state, textLeft + 9, 25, '', 2)

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
  expect(result.selectionAnchorLeft).toBe(selectionAnchorLeft)
  expect(result.leftEditor).toBe(leftEditor)
  expect(result.selectionDragSide).toBe('')
})

test('handleClickLeftSide with the secondary button outside the selection moves it and does not drag', (): void => {
  const state = createState({
    leftEditor: { cursorColumnIndex: 2, cursorRowIndex: 0 },
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  })

  const result = handleClickLeftSide(state, textLeft + 9, 45, '', 2)

  expect(result.selectionAnchorLeft).toBeUndefined()
  expect(result.leftEditor).toStrictEqual({ cursorColumnIndex: 1, cursorRowIndex: 2 })
  expect(result.selectionDragSide).toBe('')
})

test('handleClickLeftSide ignores images, errors, inline mode and the horizontal scroll bar', (): void => {
  const image = createState({ renderModeLeft: 'image' })
  const error = createState({ errorLeftMessage: 'failed' })
  const inline = createState({ diffMode: 'inline' })
  const scrollBar = createState()

  expect(handleClickLeftSide(image, 60, 20)).toBe(image)
  expect(handleClickLeftSide(error, 60, 20)).toBe(error)
  expect(handleClickLeftSide(inline, 60, 20)).toBe(inline)
  expect(handleClickLeftSide(scrollBar, 60, 20, 'DiffEditorHorizontalScrollBarThumb')).toBe(scrollBar)
})
