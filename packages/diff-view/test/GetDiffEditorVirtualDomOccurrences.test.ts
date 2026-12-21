import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'

const countOccurrenceHighlights = (value: unknown): number => {
  return JSON.stringify(value).split('"className":"DiffSelectionHighlight"').length - 1
}

test('getDiffEditorVirtualDom highlights the other occurrences of a selected word in inline mode', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo\nfoo',
    contentRight: 'foo\nfoo',
    diffMode: 'inline' as const,
    hideUnchangedRegions: false,
    maxLineY: 2,
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
    totalLineCount: 2,
  }
  // The selected instance on the first line is not highlighted; the second line's instance is.
  expect(countOccurrenceHighlights(getDiffEditorVirtualDom(state))).toBe(1)
})

test('getDiffEditorVirtualDom has no occurrence highlights without a selection', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo\nfoo',
    contentRight: 'foo\nfoo',
    diffMode: 'inline' as const,
    hideUnchangedRegions: false,
    maxLineY: 2,
    totalLineCount: 2,
  }
  expect(countOccurrenceHighlights(getDiffEditorVirtualDom(state))).toBe(0)
})
