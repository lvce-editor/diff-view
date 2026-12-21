import { expect, test } from '@jest/globals'
import type { VisibleLine } from '../src/parts/VisibleLine/VisibleLine.ts'
import { getWrapColumnCount } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import {
  getColumnFromWrappedPosition,
  getInlineRowLineCounts,
  getRowLinesClassName,
  getScrollLineCount,
  getSideBySideRowLineCounts,
  getVisibleRowLineCounts,
  getVisualLineOffset,
  getWrappedLineCount,
  getWrappedLineStarts,
  getWrappedPosition,
} from '../src/parts/GetWrappedRowLineCounts/GetWrappedRowLineCounts.ts'
import { InlineDiffRowType } from '../src/parts/InlineDiffRowType/InlineDiffRowType.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

const line = (lineNumber: number, text: string, type: VisibleLine['type'] = VisibleLineType.Normal): VisibleLine => ({
  lineNumber,
  tokens: text ? [{ text, type: '' }] : [],
  type,
})

test('getWrappedLineStarts breaks a line after every full visual line', (): void => {
  expect(getWrappedLineStarts('abcdefgh', 3)).toStrictEqual([0, 3, 6])
  expect(getWrappedLineStarts('abc', 3)).toStrictEqual([0])
  expect(getWrappedLineStarts('', 3)).toStrictEqual([0])
})

test('getWrappedLineStarts does not wrap without columns', (): void => {
  expect(getWrappedLineStarts('abcdefgh', 0)).toStrictEqual([0])
})

test('getWrappedLineStarts advances tabs to the next tab stop', (): void => {
  // The tab fills columns 1 to 8, so b starts the second visual line.
  expect(getWrappedLineStarts('a\tb', 8)).toStrictEqual([0, 2])
  expect(getWrappedLineStarts('\tab', 8)).toStrictEqual([0, 1])
})

test('getWrappedLineCount counts the visual lines of a row', (): void => {
  expect(getWrappedLineCount('a'.repeat(100), 19)).toBe(6)
  expect(getWrappedLineCount('a'.repeat(38), 19)).toBe(2)
})

test('getWrappedPosition maps a column to its visual line', (): void => {
  expect(getWrappedPosition('abcdefgh', 0, 3)).toStrictEqual({ columnInLine: 0, lineInRow: 0 })
  expect(getWrappedPosition('abcdefgh', 4, 3)).toStrictEqual({ columnInLine: 1, lineInRow: 1 })
  expect(getWrappedPosition('abcdefgh', 8, 3)).toStrictEqual({ columnInLine: 2, lineInRow: 2 })
  expect(getWrappedPosition('abcdefgh', 4, 0)).toStrictEqual({ columnInLine: 4, lineInRow: 0 })
})

test('getColumnFromWrappedPosition maps a visual line position back to a column', (): void => {
  expect(getColumnFromWrappedPosition('abcdefgh', 1, 1, 3)).toBe(4)
  // Clicking past the end of a visual line stops at its end.
  expect(getColumnFromWrappedPosition('abcdefgh', 1, 5, 3)).toBe(6)
  expect(getColumnFromWrappedPosition('abcdefgh', 9, 1, 3)).toBe(7)
  expect(getColumnFromWrappedPosition('abcdefgh', 0, -2, 3)).toBe(0)
})

test('getSideBySideRowLineCounts uses the taller side so both panes stay aligned', (): void => {
  const left = [line(1, 'short'), line(2, 'a'.repeat(40)), line(-1, '')]
  const right = [line(1, 'b'.repeat(25)), line(2, 'b'), line(3, 'c'.repeat(10))]

  expect(getSideBySideRowLineCounts(left, right, 19, 5)).toStrictEqual([5, 3, 2])
})

test('getSideBySideRowLineCounts keeps hidden rows one line tall', (): void => {
  const hidden = line(-1, 'x'.repeat(200), VisibleLineType.Hidden)

  expect(getSideBySideRowLineCounts([hidden], [hidden], 10, 10)).toStrictEqual([1])
})

test('getInlineRowLineCounts wraps text rows only', (): void => {
  const rows = [
    { lineNumberLeft: 1, lineNumberRight: null, text: 'a'.repeat(30), type: InlineDiffRowType.Deletion },
    { lineNumberLeft: null, lineNumberRight: 1, text: 'b'.repeat(10), type: InlineDiffRowType.Insertion },
    { lineNumberLeft: null, lineNumberRight: null, text: 'x'.repeat(200), type: InlineDiffRowType.Hidden },
  ]

  expect(getInlineRowLineCounts(rows, 10)).toStrictEqual([3, 1, 1])
})

test('getWrapColumnCount fits the text between the gutter, the row padding and the scroll bar', (): void => {
  // Left: 300 - 37 gutter - 2 * 12 padding - 46 scroll bar - 1 slack = 192px, 19 characters of 10px.
  // Right: the same, less the 24px hunk margin = 168px, 16 characters.
  expect(getWrapColumnCount(createHorizontalScrollState({ wordWrap: true }), 'left')).toBe(19)
  expect(getWrapColumnCount(createHorizontalScrollState({ wordWrap: true }), 'right')).toBe(16)
})

test('getWrapColumnCount uses the inline gutter and indicator columns', (): void => {
  // 601 - (9 * 2 + 9 + 28) line numbers - 16 indicator column - 2 * 8 padding - 46 - 1 = 467px, 46 columns of 10px.
  expect(getWrapColumnCount(createHorizontalScrollState({ diffMode: 'inline', wordWrap: true }), 'right')).toBe(46)
})

test('getWrapColumnCount is 0 without word wrap', (): void => {
  expect(getWrapColumnCount(createHorizontalScrollState(), 'left')).toBe(0)
  expect(getWrapColumnCount(createHorizontalScrollState({ renderModeLeft: 'image', wordWrap: true }), 'left')).toBe(0)
})

test('getVisibleRowLineCounts is empty without word wrap', (): void => {
  const state = createHorizontalScrollState({
    visibleLinesLeft: [line(1, 'a'.repeat(100))],
    visibleLinesRight: [line(1, 'a'.repeat(100))],
  })

  expect(getVisibleRowLineCounts(state)).toStrictEqual([])
})

test('getVisibleRowLineCounts measures the rendered side-by-side rows', (): void => {
  const state = createHorizontalScrollState({
    visibleLinesLeft: [line(1, 'short'), line(2, 'a'.repeat(100))],
    visibleLinesRight: [line(1, 'short'), line(2, 'b'.repeat(100))],
    wordWrap: true,
  })

  // The right line wraps into 7 visual lines of 16 characters, which is taller than the left line.
  expect(getVisibleRowLineCounts(state)).toStrictEqual([1, 7])
})

test('getVisibleRowLineCounts measures the rendered inline rows', (): void => {
  const state = createHorizontalScrollState({
    contentLeft: 'same',
    contentRight: `same\n${'b'.repeat(100)}`,
    diffMode: 'inline',
    maxLineY: 2,
    minLineY: 0,
    wordWrap: true,
  })

  expect(getVisibleRowLineCounts(state)).toStrictEqual([1, 3])
})

const firstLines = Array.from({ length: 9 }, (_, index) => `line ${index}`)

const createScrollState = (lastLine: string): ReturnType<typeof createHorizontalScrollState> => {
  const content = [...firstLines, lastLine].join('\n')
  return createHorizontalScrollState({
    contentLeft: content,
    contentRight: content,
    height: 100,
    inlineChanges: [],
    itemHeight: 20,
    totalLineCount: 10,
    totalLineCountLeft: 10,
    totalLineCountRight: 10,
    wordWrap: true,
  })
}

test('getScrollLineCount keeps the row count without word wrap', (): void => {
  const state = createScrollState('a'.repeat(40))

  expect(getScrollLineCount({ ...state, wordWrap: false })).toBe(10)
})

test('getScrollLineCount keeps the row count when no row wraps', (): void => {
  expect(getScrollLineCount(createScrollState('short'))).toBe(10)
})

test('getScrollLineCount extends the scroll range so wrapped last rows fit', (): void => {
  // The last row wraps to 3 lines, so the final view shows rows 7 to 9 (1 + 1 + 3 lines).
  const { height, itemHeight, ...rest } = createScrollState('a'.repeat(40))
  const scrollLineCount = getScrollLineCount({ ...rest, height, itemHeight })

  expect(scrollLineCount).toBe(12)
  expect(Math.floor((scrollLineCount * itemHeight - height) / itemHeight)).toBe(7)
})

test('getScrollLineCount scrolls a last row taller than the viewport to the top', (): void => {
  const state = createScrollState('a'.repeat(100))

  expect(getScrollLineCount(state)).toBe(14)
})

test('getScrollLineCount counts the visual lines when every row fits', (): void => {
  const state = {
    ...createScrollState(''),
    contentLeft: `a\n${'b'.repeat(40)}`,
    contentRight: `a\n${'b'.repeat(40)}`,
    totalLineCount: 2,
    totalLineCountLeft: 2,
    totalLineCountRight: 2,
  }

  expect(getScrollLineCount(state)).toBe(4)
})

test('getRowLinesClassName only marks rows taller than one line', (): void => {
  expect(getRowLinesClassName(undefined)).toBe('')
  expect(getRowLinesClassName(1)).toBe('')
  expect(getRowLinesClassName(3)).toBe('DiffEditorRowLines-3')
})

test('getVisualLineOffset sums the visual lines above a row', (): void => {
  expect(getVisualLineOffset([1, 3, 2], 0)).toBe(0)
  expect(getVisualLineOffset([1, 3, 2], 2)).toBe(4)
})
