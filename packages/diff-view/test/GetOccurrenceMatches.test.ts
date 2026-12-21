import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getOccurrenceMatches } from '../src/parts/GetOccurrenceMatches/GetOccurrenceMatches.ts'
import { getOccurrenceSelection } from '../src/parts/GetOccurrenceSelection/GetOccurrenceSelection.ts'

test('getOccurrenceMatches highlights the other whole-word occurrences on both sides', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo bar\nfoo',
    contentRight: 'foo baz foo\nfoo',
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  // The selected instance (right, row 0, column 0) is left out; every other occurrence is listed in row order.
  expect(getOccurrenceMatches(state)).toStrictEqual([
    { end: 3, row: 0, side: 'left', start: 0 },
    { end: 11, row: 0, side: 'right', start: 8 },
    { end: 3, row: 1, side: 'left', start: 0 },
    { end: 3, row: 1, side: 'right', start: 0 },
  ])
})

test('getOccurrenceMatches has no matches without a selection', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo',
    contentRight: 'foo foo',
  }
  expect(getOccurrenceMatches(state)).toStrictEqual([])
})

test('getOccurrenceMatches has no matches for a selection that is not a single word', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo',
    contentRight: 'foo foo',
    rightEditor: { cursorColumnIndex: 4, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceMatches(state)).toStrictEqual([])
})

test('getOccurrenceMatches ignores occurrences inside a longer identifier', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo',
    contentRight: 'foo foobar $foo foo$',
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceMatches(state)).toStrictEqual([{ end: 3, row: 0, side: 'left', start: 0 }])
})

test('getOccurrenceMatches highlights occurrences of a word selected on the original side', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'alpha beta alpha',
    contentRight: 'alpha',
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    leftEditor: { cursorColumnIndex: 5, cursorRowIndex: 0 },
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceSelection(state)?.side).toBe('left')
  expect(getOccurrenceMatches(state)).toStrictEqual([
    { end: 16, row: 0, side: 'left', start: 11 },
    { end: 5, row: 0, side: 'right', start: 0 },
  ])
})

test('getOccurrenceMatches uses the inline rows of the modified side and skips the selected instance', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo\nfoo',
    contentRight: 'foo\nfoo',
    diffMode: 'inline' as const,
    hideUnchangedRegions: false,
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceMatches(state)).toStrictEqual([{ end: 3, row: 1, side: 'inline', start: 0 }])
})

test('getOccurrenceMatches has no matches while the diff shows a notice', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'foo',
    contentRight: 'foo foo',
    diffNotice: 'tooLarge' as const,
    rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  }
  expect(getOccurrenceMatches(state)).toStrictEqual([])
})
