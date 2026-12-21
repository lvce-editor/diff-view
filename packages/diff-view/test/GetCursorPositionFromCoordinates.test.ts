import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getCursorPositionFromCoordinates } from '../src/parts/GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { HunkMarginWidth } from '../src/parts/GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('getCursorPositionFromCoordinates computes cursor position in horizontal layout', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'zero\none\ntwo',
    gutterWidthVariable: 18,
    leftWidth: 100,
    totalLineCountRight: 3,
    x: 10,
    y: 20,
  }

  // The modified pane starts after the 1px sash and the hunk margin.
  const result = getCursorPositionFromCoordinates(state, 10 + 100 + 1 + HunkMarginWidth + 18 + 28 + 12 + 27, 20 + 40)

  expect(result).toStrictEqual({
    cursorColumnIndex: 3,
    cursorRowIndex: 2,
  })
})

test('getCursorPositionFromCoordinates computes cursor position in vertical layout', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'zero\none\ntwo\nthree',
    gutterWidthVariable: 18,
    layout: 'vertical' as const,
    leftWidth: 100,
    totalLineCountRight: 4,
    x: 10,
    y: 20,
  }

  const result = getCursorPositionFromCoordinates(state, 10 + 18 + 28 + 12 + 18, 20 + 100 + 60)

  expect(result).toStrictEqual({
    cursorColumnIndex: 2,
    cursorRowIndex: 3,
  })
})

test('getCursorPositionFromCoordinates includes minLineY', (): void => {
  const state = {
    ...createDefaultState(),
    minLineY: 5,
    totalLineCountRight: 8,
    x: 0,
    y: 0,
  }

  const result = getCursorPositionFromCoordinates(state, 9 + 28 + 12, 40)

  expect(result).toStrictEqual({
    cursorColumnIndex: 0,
    cursorRowIndex: 7,
  })
})

test('getCursorPositionFromCoordinates clamps negative positions', (): void => {
  const state = {
    ...createDefaultState(),
    x: 100,
    y: 100,
  }

  const result = getCursorPositionFromCoordinates(state, 0, 0)

  expect(result).toStrictEqual({
    cursorColumnIndex: 0,
    cursorRowIndex: 0,
  })
})

test('getCursorPositionFromCoordinates clamps rows to the last right editor line', (): void => {
  const state = {
    ...createDefaultState(),
    totalLineCountRight: 3,
  }

  const result = getCursorPositionFromCoordinates(state, 0, 1000)

  expect(result).toStrictEqual({
    cursorColumnIndex: 0,
    cursorRowIndex: 2,
  })
})

test('getCursorPositionFromCoordinates clamps columns to the line length', (): void => {
  const state = {
    ...createDefaultState(),
    contentRight: 'abc',
  }

  const result = getCursorPositionFromCoordinates(state, 1000, 0)

  expect(result).toStrictEqual({
    cursorColumnIndex: 3,
    cursorRowIndex: 0,
  })
})

test('getCursorPositionFromCoordinates accounts for the horizontal scroll offset of the right pane', (): void => {
  const state = createHorizontalScrollState({ deltaXLeft: 300, deltaXRight: 500 })

  // 5px past the row padding of the visible text, plus the 500px offset, is column 50.
  const result = getCursorPositionFromCoordinates(state, 300 + 1 + HunkMarginWidth + 37 + 12 + 5, 20)

  expect(result).toStrictEqual({
    cursorColumnIndex: 50,
    cursorRowIndex: 1,
  })
})

test('getCursorPositionFromCoordinates maps a position in the original pane to the original file', (): void => {
  const state: DiffViewState = {
    ...createDefaultState(),
    contentLeft: 'one\ntwo\nthree',
    contentRight: 'x',
    leftWidth: 300,
    maxLineY: 3,
    rightWidth: 300,
    totalLineCountLeft: 3,
    totalLineCountRight: 1,
    width: 600,
  }

  // Gutter (9 + 28) plus the row padding of 12; characters are 9px wide and rows 20px high.
  expect(getCursorPositionFromCoordinates(state, 49 + 4 * 9, 45, 'left')).toStrictEqual({ cursorColumnIndex: 4, cursorRowIndex: 2 })
  // Past the end of a line, and below the last line.
  expect(getCursorPositionFromCoordinates(state, 49 + 40 * 9, 500, 'left')).toStrictEqual({ cursorColumnIndex: 5, cursorRowIndex: 2 })
})
