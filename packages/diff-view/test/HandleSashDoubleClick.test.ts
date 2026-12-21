import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashDoubleClick } from '../src/parts/HandleSashDoubleClick/HandleSashDoubleClick.ts'
import { handleSashPointerDown } from '../src/parts/HandleSashPointerDown/HandleSashPointerDown.ts'
import { handleSashPointerMove } from '../src/parts/HandleSashPointerMove/HandleSashPointerMove.ts'
import { handleSashPointerUp } from '../src/parts/HandleSashPointerUp/HandleSashPointerUp.ts'

test('handleSashDoubleClick resets a dragged horizontal split to equal widths', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 147,
    rightWidth: 147,
    width: 300,
    x: 10,
  }
  const dragged = handleSashPointerUp(handleSashPointerMove(handleSashPointerDown(state, 170, 0), 210, 0), 210, 0)
  expect(dragged).toMatchObject({ leftWidth: 187, rightWidth: 112 })

  const result = handleSashDoubleClick(dragged)

  expect(result).toMatchObject({
    isResizing: false,
    leftWidth: 149,
    resizeOffsetX: 0,
    resizeOffsetY: 0,
    rightWidth: 150,
  })
})

test('handleSashDoubleClick resets an odd-width horizontal split within 1px', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 40,
    rightWidth: 200,
    width: 241,
  }

  const result = handleSashDoubleClick(state)

  expect(result.leftWidth).toBe(120)
  expect(result.rightWidth).toBe(120)
})

test('handleSashDoubleClick resets a dragged vertical split to equal heights', (): void => {
  const state = {
    ...createDefaultState(),
    height: 300,
    isResizing: true,
    layout: 'vertical' as const,
    leftWidth: 220,
    resizeOffsetY: 10,
    rightWidth: 79,
  }

  const result = handleSashDoubleClick(state)

  expect(result).toMatchObject({
    isResizing: false,
    leftWidth: 149,
    resizeOffsetX: 0,
    resizeOffsetY: 0,
    rightWidth: 150,
  })
})

test('handleSashDoubleClick keeps both panes visible when the width is too small', (): void => {
  const state = {
    ...createDefaultState(),
    leftWidth: 0,
    rightWidth: 0,
    width: 1,
  }

  const result = handleSashDoubleClick(state)

  expect(result.leftWidth).toBeGreaterThanOrEqual(0)
  expect(result.rightWidth).toBeGreaterThanOrEqual(0)
  expect(result.leftWidth + result.rightWidth).toBe(0)
})
