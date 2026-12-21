import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { collapseUnchangedRows } from '../src/parts/CollapseUnchangedRows/CollapseUnchangedRows.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffItems from '../src/parts/DiffItems/DiffItems.ts'
import { getCursorPositionFromCoordinates } from '../src/parts/GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { getDiffRowMap } from '../src/parts/GetDiffRowMap/GetDiffRowMap.ts'
import { getHunks } from '../src/parts/GetHunks/GetHunks.ts'
import { getInlineDiffLineNumberText } from '../src/parts/GetInlineDiffLineNumberText/GetInlineDiffLineNumberText.ts'
import { getInlineDiffRowClassName } from '../src/parts/GetInlineDiffRowClassName/GetInlineDiffRowClassName.ts'
import { getInlineDiffRows, InlineDiffRowType } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'
import { getInlineDiffState } from '../src/parts/GetInlineDiffState/GetInlineDiffState.ts'
import { getScrollBarBackgroundImage } from '../src/parts/GetScrollBarBackgroundImage/GetScrollBarBackgroundImage.ts'
import { getSideBySideRevertRows } from '../src/parts/GetSideBySideRevertRows/GetSideBySideRevertRows.ts'
import { getTotalLineCount } from '../src/parts/GetTotalLineCount/GetTotalLineCount.ts'
import { getVisibleInlineDiffRows } from '../src/parts/GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'
import { getLineDom } from '../src/parts/GetVisibleLinesDom/GetLineDom/GetLineDom.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'
import { setHideUnchangedRegions } from '../src/parts/SetHideUnchangedRegions/SetHideUnchangedRegions.ts'
import { toggleCollapseUnchangedRegions } from '../src/parts/ToggleCollapseUnchangedRegions/ToggleCollapseUnchangedRegions.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

const lineCount = 20
const changedIndex = 9
const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`)
const linesRight = linesLeft.map((line, index) => (index === changedIndex ? 'changed' : line))
const contentLeft = linesLeft.join('\n')
const contentRight = linesRight.join('\n')
const inlineChanges = [
  ...Array.from({ length: changedIndex }, (_, index) => ({ leftIndex: index, rightIndex: index, type: 0 })),
  { leftIndex: changedIndex, rightIndex: changedIndex, type: 2 },
  { leftIndex: changedIndex, rightIndex: changedIndex, type: 1 },
  ...Array.from({ length: lineCount - changedIndex - 1 }, (_, index) => ({
    leftIndex: changedIndex + 1 + index,
    rightIndex: changedIndex + 1 + index,
    type: 0,
  })),
]

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => ({
  ...createDefaultState(),
  contentLeft,
  contentRight,
  height: 400,
  inlineChanges,
  itemHeight: 20,
  maxLineY: 20,
  totalLineCount: lineCount,
  totalLineCountLeft: lineCount,
  totalLineCountRight: lineCount,
  ...overrides,
})

const unchanged = 'u'
const changed = 'c'
const isUnchanged = (row: string): boolean => row === unchanged
const createHiddenRow = (count: number): string => `hidden:${count}`
const unchangedRows = (count: number): readonly string[] => {
  const rows: string[] = []
  for (let index = 0; index < count; index++) {
    rows.push(unchanged)
  }
  return rows
}

test('collapseUnchangedRows keeps three context lines around a change and hides the rest', () => {
  const rows = [...unchangedRows(10), changed, ...unchangedRows(10)]
  expect(collapseUnchangedRows(rows, isUnchanged, createHiddenRow)).toStrictEqual([
    'hidden:7',
    ...unchangedRows(3),
    changed,
    ...unchangedRows(3),
    'hidden:7',
  ])
})

test('collapseUnchangedRows does not collapse runs that would hide fewer than three lines', () => {
  const between = [changed, ...unchangedRows(8), changed]
  expect(collapseUnchangedRows(between, isUnchanged, createHiddenRow)).toStrictEqual(between)
  const leading = [...unchangedRows(5), changed]
  expect(collapseUnchangedRows(leading, isUnchanged, createHiddenRow)).toStrictEqual(leading)
  const trailing = [changed, ...unchangedRows(5)]
  expect(collapseUnchangedRows(trailing, isUnchanged, createHiddenRow)).toStrictEqual(trailing)
})

test('collapseUnchangedRows collapses a run between two changes that hides exactly three lines', () => {
  const rows = [changed, ...unchangedRows(9), changed]
  expect(collapseUnchangedRows(rows, isUnchanged, createHiddenRow)).toStrictEqual([
    changed,
    ...unchangedRows(3),
    'hidden:3',
    ...unchangedRows(3),
    changed,
  ])
})

test('collapseUnchangedRows collapses a file without changes into a single placeholder', () => {
  expect(collapseUnchangedRows(unchangedRows(5), isUnchanged, createHiddenRow)).toStrictEqual(['hidden:5'])
  expect(collapseUnchangedRows(unchangedRows(2), isUnchanged, createHiddenRow)).toStrictEqual(unchangedRows(2))
  expect(collapseUnchangedRows([], isUnchanged, createHiddenRow)).toStrictEqual([])
})

test('getVisibleInlineDiffRows inserts hidden placeholder rows only when enabled', () => {
  expect(getVisibleInlineDiffRows(inlineChanges)).toHaveLength(lineCount)
  const rows = getVisibleInlineDiffRows(inlineChanges, true)
  expect(rows).toHaveLength(9)
  expect(rows[0]).toStrictEqual({ hiddenLineCount: 6 })
  expect(rows[4].leftChange?.type).toBe(2)
  expect(rows[4].rightChange?.type).toBe(1)
  expect(rows[8]).toStrictEqual({ hiddenLineCount: 7 })
})

test('getDiffRowMap maps placeholder rows to no document line and keeps real line numbers', () => {
  const map = getDiffRowMap(createState({ hideUnchangedRegions: true }))
  expect(map.right.displayToDocument).toStrictEqual([null, 6, 7, 8, 9, 10, 11, 12, null])
  expect(map.left.displayToDocument).toStrictEqual([null, 6, 7, 8, 9, 10, 11, 12, null])
  expect(map.right.documentToDisplay[changedIndex]).toBe(4)
})

test('getDiffRowMap maps inline placeholder rows to no document line', () => {
  const map = getDiffRowMap(createState({ diffMode: 'inline', hideUnchangedRegions: true }))
  expect(map.right.displayToDocument).toStrictEqual([null, 6, 7, 8, null, 9, 10, 11, 12, null])
  expect(map.left.displayToDocument).toStrictEqual([null, 6, 7, 8, 9, null, 10, 11, 12, null])
})

test('clicking a row after a placeholder resolves to the real document line', () => {
  const state = createState({ hideUnchangedRegions: true, leftWidth: 48, x: 0, y: 0 })
  const position = getCursorPositionFromCoordinates(state, 48 + 1000, 4 * 20 + 1)
  expect(position.cursorRowIndex).toBe(changedIndex)
})

test('getSideBySideRevertRows targets the collapsed display row of the hunk', () => {
  const hunks = getHunks(inlineChanges)
  expect(getSideBySideRevertRows(inlineChanges, hunks)[changedIndex]).toBe(0)
  const rows = getSideBySideRevertRows(inlineChanges, hunks, true)
  expect(rows[4]).toBe(0)
  expect(rows.filter((row) => row !== undefined)).toHaveLength(1)
})

test('getScrollBarBackgroundImage positions markers relative to the collapsed rows', () => {
  expect(getScrollBarBackgroundImage(inlineChanges, 9, true)).toContain('44.4444%')
  expect(getScrollBarBackgroundImage(inlineChanges, 20)).toContain('45%')
})

test('getInlineDiffRows collapses unchanged regions with correct line numbers', () => {
  const rows = getInlineDiffRows(contentLeft, contentRight, true)
  expect(rows.map((row) => [row.type, row.lineNumberLeft, row.lineNumberRight])).toStrictEqual([
    [InlineDiffRowType.Hidden, null, null],
    [InlineDiffRowType.Context, 7, 7],
    [InlineDiffRowType.Context, 8, 8],
    [InlineDiffRowType.Context, 9, 9],
    [InlineDiffRowType.Deletion, 10, null],
    [InlineDiffRowType.Insertion, null, 10],
    [InlineDiffRowType.Context, 11, 11],
    [InlineDiffRowType.Context, 12, 12],
    [InlineDiffRowType.Context, 13, 13],
    [InlineDiffRowType.Hidden, null, null],
  ])
  expect(rows[0].text).toBe('6 hidden lines')
  expect(rows[9].text).toBe('7 hidden lines')
  expect(getInlineDiffRows(contentLeft, contentRight)).toHaveLength(21)
})

test('getInlineDiffState and getTotalLineCount count collapsed rows', async () => {
  const sideBySide = await getInlineDiffStateWithChanges('side-by-side')
  expect(sideBySide).toBe(9)
  const inline = await getInlineDiffStateWithChanges('inline')
  expect(inline).toBe(10)
  expect(getTotalLineCount('side-by-side', contentLeft, contentRight, '', '', '', '', '', '', 'text', 'text', inlineChanges, true)).toBe(9)
  expect(getTotalLineCount('side-by-side', contentLeft, contentRight, '', '', '', '', '', '', 'text', 'text', inlineChanges, false)).toBe(20)
  expect(getTotalLineCount('inline', contentLeft, contentRight, '', '', '', '', '', '', 'text', 'text', inlineChanges, true)).toBe(10)
})

const getInlineDiffStateWithChanges = async (diffMode: 'inline' | 'side-by-side'): Promise<number> => {
  const { DiffWorker } = await import('@lvce-editor/rpc-registry')
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => inlineChanges,
  })
  const { totalLineCount } = await getInlineDiffState(contentLeft, contentRight, diffMode, true)
  return totalLineCount
}

test('toggleCollapseUnchangedRegions collapses side-by-side rows and toggling off restores them', () => {
  const original = createState()
  const collapsed = toggleCollapseUnchangedRegions(original)
  expect(collapsed.hideUnchangedRegions).toBe(true)
  expect(collapsed.totalLineCount).toBe(9)
  expect(collapsed.scrollBarActive).toBe(false)
  expect(collapsed.visibleLinesRight.map((line) => line.lineNumber)).toStrictEqual([-1, 7, 8, 9, 10, 11, 12, 13, -1])
  expect(collapsed.visibleLinesLeft[0]).toStrictEqual({
    lineNumber: -1,
    tokens: [{ text: '6 hidden lines', type: '' }],
    type: VisibleLineType.Hidden,
  })
  expect(collapsed.visibleLinesLeft[8].tokens).toStrictEqual([{ text: '7 hidden lines', type: '' }])

  const restored = toggleCollapseUnchangedRegions(collapsed)
  expect(restored.hideUnchangedRegions).toBe(false)
  expect(restored.totalLineCount).toBe(20)
  expect(restored.visibleLinesRight.map((line) => line.lineNumber)).toStrictEqual(Array.from({ length: 20 }, (_, index) => index + 1))
})

test('setHideUnchangedRegions returns the same state when the value is unchanged', () => {
  const state = createState()
  expect(setHideUnchangedRegions(state, false)).toBe(state)
})

test('toggleCollapseUnchangedRegions collapses inline rows', () => {
  const collapsed = toggleCollapseUnchangedRegions(createState({ diffMode: 'inline' }))
  expect(collapsed.totalLineCount).toBe(10)
  const restored = toggleCollapseUnchangedRegions(collapsed)
  expect(restored.totalLineCount).toBe(21)
})

test('handleClickAction toggles collapsing unchanged regions', async () => {
  const result = await handleClickAction(createState(), ActionName.ToggleCollapseUnchangedRegions)
  expect(result.hideUnchangedRegions).toBe(true)
})

test('DiffItems re-renders when hideUnchangedRegions changes', () => {
  const state = createState()
  expect(DiffItems.isEqual(state, { ...state, hideUnchangedRegions: true })).toBe(false)
})

test('placeholder rows render with the hidden lines class and no line number', () => {
  const [node] = getLineDom({ lineNumber: -1, tokens: [{ text: '6 hidden lines', type: '' }], type: VisibleLineType.Hidden })
  expect(node.className).toBe(`${ClassNames.EditorRow} ${ClassNames.DiffEditorHiddenLines}`)
  const hiddenRow = { lineNumberLeft: null, lineNumberRight: null, text: '6 hidden lines', type: InlineDiffRowType.Hidden }
  expect(getInlineDiffRowClassName(hiddenRow)).toBe(`${ClassNames.EditorRow} ${ClassNames.DiffEditorHiddenLines}`)
  expect(getInlineDiffLineNumberText(hiddenRow)).toStrictEqual({ left: '', right: '' })
})

test('getDiffEditorVirtualDom renders placeholder rows when unchanged regions are collapsed', () => {
  const sideBySide = getDiffEditorVirtualDom(toggleCollapseUnchangedRegions(createState()))
  expect(sideBySide.filter((node) => node.className === `${ClassNames.EditorRow} ${ClassNames.DiffEditorHiddenLines}`)).toHaveLength(4)
  expect(sideBySide.some((node) => node.name === `${ActionName.RevertBlock}:0`)).toBe(true)

  const inline = getDiffEditorVirtualDom(toggleCollapseUnchangedRegions(createState({ diffMode: 'inline' })))
  expect(inline.filter((node) => node.className === `${ClassNames.EditorRow} ${ClassNames.DiffEditorHiddenLines}`)).toHaveLength(2)
  expect(inline.some((node) => node.text === '7 hidden lines')).toBe(true)
})
