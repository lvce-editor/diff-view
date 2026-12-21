import { expect, test } from '@jest/globals'
import type { VisibleLine } from '../src/parts/VisibleLine/VisibleLine.ts'
import { isEqual } from '../src/parts/DiffCss/DiffCss.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

const line = (lineNumber: number, text: string): VisibleLine => ({
  lineNumber,
  tokens: [{ text, type: '' }],
  type: VisibleLineType.Normal,
})

// Rows: unchanged, inserted (hunk 0), unchanged, inserted (hunk 1).
const createHunkState = (layout: 'horizontal' | 'vertical' = 'horizontal'): ReturnType<typeof createHorizontalScrollState> => {
  return createHorizontalScrollState({
    contentLeft: 'shared\nshared',
    contentRight: 'shared\nnew one\nshared\nnew two',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
      { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
      { leftIndex: 1, rightIndex: 2, type: InlineDiffChangeType.None },
      { leftIndex: -1, rightIndex: 3, type: InlineDiffChangeType.Insertion },
    ],
    layout,
    maxLineY: 4,
    totalLineCountLeft: 2,
    totalLineCountRight: 4,
    visibleLinesLeft: [line(1, 'shared'), line(2, 'shared')],
    visibleLinesRight: [line(1, 'shared'), line(2, 'new one'), line(3, 'shared'), line(4, 'new two')],
  })
}

test('renderCss places each hunk button pair at the top of its first visible row', (): void => {
  const oldState = createHunkState()
  const newState = { ...oldState, rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } }

  const css = renderCss(oldState, newState)[2]

  expect(css).toContain('.DiffEditorHunkMargin .DiffEditorHunkRow-1 {\n  top: calc(var(--ItemHeight) * 1);\n}')
  expect(css).toContain('.DiffEditorHunkMargin .DiffEditorHunkRow-3 {\n  top: calc(var(--ItemHeight) * 3);\n}')
  expect(css).not.toContain('DiffEditorHunkRow-2')
  // The right pane is narrower by the 24px margin, which sits between the sash and the pane.
  expect(css).toContain('.DiffEditorContentRight {\n  width: calc(var(--RightWidth) - 24px);\n}')
})

test('renderCss has no hunk margin in the vertical layout, where the buttons stay in the rows', (): void => {
  const oldState = createHunkState('vertical')
  const newState = { ...oldState, rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } }

  const css = renderCss(oldState, newState)[2]

  expect(css).not.toContain('DiffEditorHunkRow-')
  expect(css).toContain('.DiffEditorContentRight {\n  height: var(--RightWidth);\n}')
})

test('renderCss offsets a hunk below a wrapped row by the visual lines of that row', (): void => {
  // The 100 character row wraps into 7 visual lines of 16 characters, so the hunk rows below it start 7 lines down.
  const oldState = {
    ...createHunkState(),
    visibleLinesRight: [line(1, 'x'.repeat(100)), line(2, 'new one'), line(3, 'shared'), line(4, 'new two')],
    wordWrap: true,
  }
  const newState = { ...oldState, rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } }

  const css = renderCss(oldState, newState)[2]

  expect(css).toContain('.DiffEditorHunkMargin .DiffEditorHunkRow-1 {\n  top: calc(var(--ItemHeight) * 7);\n}')
  expect(css).toContain('.DiffEditorHunkMargin .DiffEditorHunkRow-3 {\n  top: calc(var(--ItemHeight) * 9);\n}')
})

test('the CSS is stale-checked when a hunk moves without any other change to the scroll position', (): void => {
  const oldState = createHunkState()
  const newState = { ...oldState, inlineChanges: [...oldState.inlineChanges] }

  expect(isEqual(oldState, newState)).toBe(false)
  expect(isEqual(oldState, oldState)).toBe(true)
})
