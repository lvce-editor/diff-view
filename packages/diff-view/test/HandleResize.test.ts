import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleResize } from '../src/parts/HandleResize/HandleResize.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

test('handleResize updates scroll bounds and visible lines for a smaller viewport', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'left-1\nleft-2\nleft-3',
    contentRight: 'right-1\nright-2\nright-3',
    deltaY: 60,
    height: 100,
    itemHeight: 20,
    leftWidth: 148,
    rightWidth: 148,
    totalLineCount: 3,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
    width: 300,
    x: 10,
    y: 10,
  }

  const result = handleResize(state, { height: 40, width: 260 })

  expect(result).toStrictEqual({
    ...state,
    deltaY: 20,
    finalDeltaY: 20,
    height: 40,
    leftWidth: 129,
    maxLineY: 3,
    minLineY: 1,
    rightWidth: 130,
    scrollBarActive: true,
    scrollBarHeight: 30,
    visibleLinesLeft: [
      { lineNumber: 2, tokens: [{ text: 'left-2', type: '' }], type: VisibleLineType.Normal },
      { lineNumber: 3, tokens: [{ text: 'left-3', type: '' }], type: VisibleLineType.Normal },
    ],
    visibleLinesRight: [
      { lineNumber: 2, tokens: [{ text: 'right-2', type: '' }], type: VisibleLineType.Normal },
      { lineNumber: 3, tokens: [{ text: 'right-3', type: '' }], type: VisibleLineType.Normal },
    ],
    width: 260,
  })
})

const createDiffState = (overrides: Partial<DiffViewState> = {}): DiffViewState => ({
  ...createDefaultState(),
  contentLeft: 'left-1\nleft-2',
  contentRight: 'right-1\nright-2',
  height: 100,
  itemHeight: 20,
  totalLineCount: 2,
  totalLineCountLeft: 2,
  totalLineCountRight: 2,
  uri: 'diff://a<->b',
  width: 1200,
  ...overrides,
})

test('handleResize switches a diff:// view to inline below the breakpoint', (): void => {
  const result = handleResize(createDiffState(), { height: 100, width: 800 })

  expect(result.diffMode).toBe('inline')
  expect(result.width).toBe(800)
})

test('handleResize switches an inline diff:// view back to side by side at the breakpoint', (): void => {
  const state = createDiffState({ diffMode: 'inline', width: 800 })

  const result = handleResize(state, { height: 100, width: 900 })

  expect(result.diffMode).toBe('side-by-side')
  expect(result.width).toBe(900)
})

test('handleResize keeps an explicit inline choice when the view is wide', (): void => {
  const state = createDiffState({ diffMode: 'inline', diffModeExplicit: true, width: 800 })

  const result = handleResize(state, { height: 100, width: 1200 })

  expect(result.diffMode).toBe('inline')
})

test('handleResize keeps an explicit side-by-side choice when the view is narrow', (): void => {
  const state = createDiffState({ diffModeExplicit: true })

  const result = handleResize(state, { height: 100, width: 800 })

  expect(result.diffMode).toBe('side-by-side')
})

test('handleResize does not change the mode for non diff:// uris', (): void => {
  const state = createDiffState({ uri: '/tmp/file.txt' })

  const result = handleResize(state, { height: 100, width: 800 })

  expect(result.diffMode).toBe('side-by-side')
})
