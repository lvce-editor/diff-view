import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual as isCssEqual } from '../src/parts/DiffCss/DiffCss.ts'
import { isEqual as isItemsEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { WordWrapScrollBarSpace } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { HunkMarginWidth } from '../src/parts/GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getSelectionRects } from '../src/parts/GetSelectionRects/GetSelectionRects.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'

const content = 'alpha\nbeta\ngamma'

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: content,
    contentRight: content,
    gutterWidthVariable: 18,
    leftWidth: 600,
    maxLineY: 3,
    minLineY: 0,
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 2 },
    rightWidth: 600,
    selectionAnchorRight: { cursorColumnIndex: 2, cursorRowIndex: 0 },
    totalLineCount: 3,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
    width: 1200,
    ...overrides,
  }
}

// Gutter (18 + 28) plus the row padding of 12; characters are 9px wide.
const textLeft = 58
const charWidth = 9

test('getSelectionRects highlights each selected line, including selected line breaks', (): void => {
  expect(getSelectionRects(createState(), [])).toStrictEqual([
    { left: textLeft + 2 * charWidth, top: 0, width: 4 * charWidth },
    { left: textLeft, top: 20, width: 5 * charWidth },
    { left: textLeft, top: 40, width: 3 * charWidth },
  ])
})

test('getSelectionRects is the same when the cursor is before the anchor', (): void => {
  const state = createState({
    rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 3, cursorRowIndex: 2 },
  })

  expect(getSelectionRects(state, [])).toStrictEqual(getSelectionRects(createState(), []))
})

test('getSelectionRects skips rows outside of the viewport', (): void => {
  const state = createState({ maxLineY: 3, minLineY: 1 })

  expect(getSelectionRects(state, [])).toStrictEqual([
    { left: textLeft, top: 0, width: 5 * charWidth },
    { left: textLeft, top: 20, width: 3 * charWidth },
  ])
})

test('getSelectionRects returns nothing without a selection', (): void => {
  expect(getSelectionRects(createState({ selectionAnchorRight: undefined }), [])).toStrictEqual([])
  expect(getSelectionRects(createState({ selectionAnchorRight: { cursorColumnIndex: 3, cursorRowIndex: 2 } }), [])).toStrictEqual([])
})

test('getSelectionRects in inline mode highlights the modified lines in the inline rows', (): void => {
  // Inline rows: 'alpha' (unchanged), 'beta' (deleted), 'BETA' (inserted), 'gamma' (unchanged).
  const state = createState({
    contentLeft: content,
    contentRight: 'alpha\nBETA\ngamma',
    diffMode: 'inline',
    maxLineY: 4,
    totalLineCount: 4,
    width: 1200,
  })
  // Two line number columns (2 * 18 + 9 + 28), the indicator column (16) and the inline row padding of 8.
  const inlineTextLeft = 2 * 18 + 9 + 28 + 16 + 8

  expect(getSelectionRects(state, [])).toStrictEqual([
    { left: inlineTextLeft + 2 * charWidth, top: 0, width: 4 * charWidth },
    { left: inlineTextLeft, top: 40, width: 5 * charWidth },
    { left: inlineTextLeft, top: 60, width: 3 * charWidth },
  ])
})

test('getSelectionRects splits wrapped lines into one rectangle per visual line', (): void => {
  // Four characters fit on a visual line. The hunk margin takes HunkMarginWidth of the right pane.
  const rightWidth = HunkMarginWidth + 2 * 12 + WordWrapScrollBarSpace + 1 + 4 * charWidth
  const state = createState({
    contentLeft: 'abcdefghij\nxy',
    contentRight: 'abcdefghij\nxy',
    lineNumbers: false,
    maxLineY: 2,
    rightEditor: { cursorColumnIndex: 1, cursorRowIndex: 1 },
    rightWidth,
    selectionAnchorRight: { cursorColumnIndex: 2, cursorRowIndex: 0 },
    totalLineCount: 2,
    totalLineCountLeft: 2,
    totalLineCountRight: 2,
    wordWrap: true,
  })

  // The wrapped line shows four characters per visual line, then xy is on the next row. cspell:disable-line
  expect(getSelectionRects(state, [3, 1])).toStrictEqual([
    { left: 12 + 2 * charWidth, top: 0, width: 2 * charWidth },
    { left: 12, top: 20, width: 4 * charWidth },
    { left: 12, top: 40, width: 3 * charWidth },
    { left: 12, top: 60, width: charWidth },
  ])
})

test('getSelectionRects cuts off parts that are scrolled out of the pane', (): void => {
  const longLine = 'x'.repeat(200)
  const state = createState({
    contentLeft: longLine,
    contentRight: longLine,
    deltaXRight: 100,
    maxLineY: 1,
    rightEditor: { cursorColumnIndex: 200, cursorRowIndex: 0 },
    rightWidth: 300,
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
    totalLineCount: 1,
    totalLineCountLeft: 1,
    totalLineCountRight: 1,
    width: 600,
  })

  const [rect] = getSelectionRects(state, [])

  expect(rect.left).toBe(46)
  expect(rect.left + rect.width).toBeLessThanOrEqual(300)
})

test('the selection is rendered as elements before the cursor and positioned by css', (): void => {
  const state = { ...createState(), id: 1 }

  const dom = getDiffEditorVirtualDom(state)
  const classNames = dom.map((node) => node.className ?? '')
  const firstSelection = classNames.indexOf(`${ClassNames.DiffEditorSelection} ${ClassNames.DiffEditorSelection}-0`)
  const cursor = classNames.findIndex((className) => className.includes('EditorCursorRight'))
  expect(classNames.filter((className) => className.startsWith(`${ClassNames.DiffEditorSelection} `))).toHaveLength(3)
  expect(firstSelection).toBeGreaterThan(-1)
  expect(firstSelection).toBeLessThan(cursor)

  const css = renderCss(createDefaultState(), state)[2]
  expect(css).toContain(
    `.DiffEditor .DiffEditorContentRight .DiffEditorSelection-0,\n.InlineDiffEditor .InlineDiffEditorContent .DiffEditorSelection-0 {\n  left: ${textLeft + 2 * charWidth}px;\n  top: 0px;\n  width: ${4 * charWidth}px;\n}`,
  )
})

test('changing the selection updates the rendered elements and css', (): void => {
  const oldState = createState({ selectionAnchorRight: undefined })
  const newState = createState()

  expect(isItemsEqual(oldState, newState)).toBe(false)
  expect(isCssEqual(oldState, newState)).toBe(false)
  expect(isItemsEqual(newState, { ...newState })).toBe(true)
  expect(isCssEqual(newState, { ...newState })).toBe(true)
})

const createLeftState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return createState({
    leftEditor: { cursorColumnIndex: 2, cursorRowIndex: 1 },
    selectionAnchorLeft: { cursorColumnIndex: 1, cursorRowIndex: 0 },
    selectionAnchorRight: undefined,
    ...overrides,
  })
}

test('getSelectionRects highlights the selection of the original side in its pane', (): void => {
  expect(getSelectionRects(createLeftState(), [], 'left')).toStrictEqual([
    { left: textLeft + charWidth, top: 0, width: 5 * charWidth },
    { left: textLeft, top: 20, width: 2 * charWidth },
  ])
  expect(getSelectionRects(createLeftState(), [])).toStrictEqual([])
})

test('the original side has no selection in inline mode', (): void => {
  expect(getSelectionRects(createLeftState({ diffMode: 'inline' }), [], 'left')).toStrictEqual([])
})

test('the selection of the original side is rendered in the original pane and positioned by css', (): void => {
  const state = { ...createLeftState(), id: 1 }

  const dom = getDiffEditorVirtualDom(state)
  const leftContent = dom.findIndex((node) => node.className === `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`)
  const rightContent = dom.findIndex((node) => node.className === `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight}`)
  const classNames = dom.map((node) => node.className ?? '')
  const firstSelection = classNames.indexOf(`${ClassNames.DiffEditorSelection} ${ClassNames.DiffEditorSelection}-0`)
  const lastSelection = classNames.lastIndexOf(`${ClassNames.DiffEditorSelection} ${ClassNames.DiffEditorSelection}-1`)
  expect(classNames.filter((className) => className.startsWith(`${ClassNames.DiffEditorSelection} `))).toHaveLength(2)
  expect(firstSelection).toBeGreaterThan(leftContent)
  expect(lastSelection).toBeLessThan(rightContent)
  // The original side takes focus through its hidden text area, which comes before the selection.
  expect(classNames.indexOf(ClassNames.DiffEditorOriginalInput)).toBeGreaterThan(leftContent)
  expect(classNames.indexOf(ClassNames.DiffEditorOriginalInput)).toBeLessThan(firstSelection)

  const css = renderCss(createDefaultState(), state)[2]
  expect(css).toContain(
    `.DiffEditor .DiffEditorContentLeft .DiffEditorSelection-1 {\n  left: ${textLeft}px;\n  top: 20px;\n  width: ${2 * charWidth}px;\n}`,
  )
})

test('changing the selection of the original side updates the rendered elements and css', (): void => {
  const oldState = createLeftState({ selectionAnchorLeft: undefined })
  const newState = createLeftState()
  const extended = createLeftState({ leftEditor: { cursorColumnIndex: 4, cursorRowIndex: 1 } })

  expect(isItemsEqual(oldState, newState)).toBe(false)
  expect(isCssEqual(oldState, newState)).toBe(false)
  expect(isCssEqual(newState, extended)).toBe(false)
  expect(isItemsEqual(newState, { ...newState })).toBe(true)
  expect(isCssEqual(newState, { ...newState })).toBe(true)
})
