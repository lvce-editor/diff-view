import { expect, test } from '@jest/globals'
import type { InlineDiffRow } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'
import { findLookAheadMatch } from '../src/parts/FindLookAheadMatch/FindLookAheadMatch.ts'
import { getContextRow } from '../src/parts/GetContextRow/GetContextRow.ts'
import { getDeletionRow } from '../src/parts/GetDeletionRow/GetDeletionRow.ts'
import { getDeletionRows } from '../src/parts/GetDeletionRows/GetDeletionRows.ts'
import { getInlineDiffRows, InlineDiffRowType } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'
import { getInsertionRow } from '../src/parts/GetInsertionRow/GetInsertionRow.ts'
import { getInsertionRows } from '../src/parts/GetInsertionRows/GetInsertionRows.ts'
import { getLines } from '../src/parts/GetLines/GetLines.ts'
import { getLookAheadRows } from '../src/parts/GetLookAheadRows/GetLookAheadRows.ts'

test('getLines splits content into lines', (): void => {
  expect(getLines('a\nb')).toStrictEqual(['a', 'b'])
})

test('getLines returns one empty line for empty content', (): void => {
  expect(getLines('')).toStrictEqual([''])
})

test('findLookAheadMatch finds a matching line within the lookahead limit', (): void => {
  expect(findLookAheadMatch(['a', 'b', 'c', 'd'], 1, 'd')).toBe(3)
})

test('findLookAheadMatch returns -1 when the match is outside the lookahead limit', (): void => {
  expect(findLookAheadMatch(['a', 'b', 'c', 'd', 'e'], 0, 'e')).toBe(-1)
})

test('getContextRow creates a context row', (): void => {
  expect(getContextRow(1, 2, 'same')).toStrictEqual({
    lineNumberLeft: 1,
    lineNumberRight: 2,
    text: 'same',
    type: InlineDiffRowType.Context,
  })
})

test('getDeletionRow creates a deletion row', (): void => {
  expect(getDeletionRow(3, 'removed')).toStrictEqual({
    lineNumberLeft: 3,
    lineNumberRight: null,
    text: 'removed',
    type: InlineDiffRowType.Deletion,
  })
})

test('getInsertionRow creates an insertion row', (): void => {
  expect(getInsertionRow(4, 'added')).toStrictEqual({
    lineNumberLeft: null,
    lineNumberRight: 4,
    text: 'added',
    type: InlineDiffRowType.Insertion,
  })
})

test('getDeletionRows creates deletion rows for a line range', (): void => {
  expect(getDeletionRows(['a', 'b', 'c'], 1, 3, 7)).toStrictEqual([
    {
      lineNumberLeft: 7,
      lineNumberRight: null,
      text: 'b',
      type: InlineDiffRowType.Deletion,
    },
    {
      lineNumberLeft: 8,
      lineNumberRight: null,
      text: 'c',
      type: InlineDiffRowType.Deletion,
    },
  ])
})

test('getInsertionRows creates insertion rows for a line range', (): void => {
  expect(getInsertionRows(['a', 'b', 'c'], 1, 3, 9)).toStrictEqual([
    {
      lineNumberLeft: null,
      lineNumberRight: 9,
      text: 'b',
      type: InlineDiffRowType.Insertion,
    },
    {
      lineNumberLeft: null,
      lineNumberRight: 10,
      text: 'c',
      type: InlineDiffRowType.Insertion,
    },
  ])
})

test('getLookAheadRows returns deletion rows when the right line appears ahead on the left', (): void => {
  expect(getLookAheadRows(['a', 'removed', 'b'], ['a', 'b'], 1, 1, 2, 2)).toStrictEqual({
    leftCount: 1,
    rightCount: 0,
    rows: [
      {
        lineNumberLeft: 2,
        lineNumberRight: null,
        text: 'removed',
        type: InlineDiffRowType.Deletion,
      },
    ],
  })
})

test('getLookAheadRows returns insertion rows when the left line appears ahead on the right', (): void => {
  expect(getLookAheadRows(['a', 'b'], ['a', 'added', 'b'], 1, 1, 2, 2)).toStrictEqual({
    leftCount: 0,
    rightCount: 1,
    rows: [
      {
        lineNumberLeft: null,
        lineNumberRight: 2,
        text: 'added',
        type: InlineDiffRowType.Insertion,
      },
    ],
  })
})

test('getLookAheadRows returns undefined when no lookahead match exists', (): void => {
  expect(getLookAheadRows(['a', 'b'], ['a', 'c'], 1, 1, 2, 2)).toBeUndefined()
})

test('getInlineDiffRows returns context rows for identical content', (): void => {
  expect(getInlineDiffRows('a\nb', 'a\nb')).toStrictEqual([
    {
      lineNumberLeft: 1,
      lineNumberRight: 1,
      text: 'a',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: 2,
      lineNumberRight: 2,
      text: 'b',
      type: InlineDiffRowType.Context,
    },
  ])
})

test('getInlineDiffRows returns deletion and insertion rows for changed content', (): void => {
  expect(getInlineDiffRows('a\nold\nc', 'a\nnew\nc')).toStrictEqual([
    {
      lineNumberLeft: 1,
      lineNumberRight: 1,
      text: 'a',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: 2,
      lineNumberRight: null,
      text: 'old',
      type: InlineDiffRowType.Deletion,
    },
    {
      lineNumberLeft: null,
      lineNumberRight: 2,
      text: 'new',
      type: InlineDiffRowType.Insertion,
    },
    {
      lineNumberLeft: 3,
      lineNumberRight: 3,
      text: 'c',
      type: InlineDiffRowType.Context,
    },
  ])
})

test('getInlineDiffRows uses lookahead rows for inserted lines', (): void => {
  expect(getInlineDiffRows('a\nc', 'a\nb\nc')).toStrictEqual([
    {
      lineNumberLeft: 1,
      lineNumberRight: 1,
      text: 'a',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: null,
      lineNumberRight: 2,
      text: 'b',
      type: InlineDiffRowType.Insertion,
    },
    {
      lineNumberLeft: 2,
      lineNumberRight: 3,
      text: 'c',
      type: InlineDiffRowType.Context,
    },
  ])
})

test('getInlineDiffRows inserts decorator rows for merge conflict markers', (): void => {
  expect(
    getInlineDiffRows('<<<<<<< HEAD\ncurrent\n=======\nincoming\n>>>>>>> branch', '<<<<<<< HEAD\ncurrent\n=======\nincoming\n>>>>>>> branch'),
  ).toStrictEqual([
    {
      lineNumberLeft: null,
      lineNumberRight: null,
      text: 'Accept current change | Accept incoming change | Accept both',
      type: InlineDiffRowType.GitButtons,
    },
    {
      lineNumberLeft: 1,
      lineNumberRight: 1,
      text: '<<<<<<< HEAD',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: 2,
      lineNumberRight: 2,
      text: 'current',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: 3,
      lineNumberRight: 3,
      text: '=======',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: null,
      lineNumberRight: null,
      text: 'Incoming Change',
      type: InlineDiffRowType.IncomingChange,
    },
    {
      lineNumberLeft: 4,
      lineNumberRight: 4,
      text: 'incoming',
      type: InlineDiffRowType.Context,
    },
    {
      lineNumberLeft: 5,
      lineNumberRight: 5,
      text: '>>>>>>> branch',
      type: InlineDiffRowType.Context,
    },
  ])
})

const summarizeRows = (rows: readonly InlineDiffRow[]): readonly (readonly [InlineDiffRowType, number | null, number | null, string])[] => {
  return rows.map((row) => [row.type, row.lineNumberLeft, row.lineNumberRight, row.text])
}

test('getInlineDiffRows shows all deletions before insertions for a 5 line replacement', (): void => {
  const rows = getInlineDiffRows('a\no1\no2\no3\no4\no5\nz', 'a\nn1\nn2\nn3\nn4\nn5\nz')
  expect(summarizeRows(rows)).toStrictEqual([
    [InlineDiffRowType.Context, 1, 1, 'a'],
    [InlineDiffRowType.Deletion, 2, null, 'o1'],
    [InlineDiffRowType.Deletion, 3, null, 'o2'],
    [InlineDiffRowType.Deletion, 4, null, 'o3'],
    [InlineDiffRowType.Deletion, 5, null, 'o4'],
    [InlineDiffRowType.Deletion, 6, null, 'o5'],
    [InlineDiffRowType.Insertion, null, 2, 'n1'],
    [InlineDiffRowType.Insertion, null, 3, 'n2'],
    [InlineDiffRowType.Insertion, null, 4, 'n3'],
    [InlineDiffRowType.Insertion, null, 5, 'n4'],
    [InlineDiffRowType.Insertion, null, 6, 'n5'],
    [InlineDiffRowType.Context, 7, 7, 'z'],
  ])
})

test('getInlineDiffRows orders deletions before insertions separately for each replaced block', (): void => {
  const rows = getInlineDiffRows('a\no1\no2\nb\np1\nc', 'a\nn1\nn2\nb\nq1\nc')
  expect(summarizeRows(rows)).toStrictEqual([
    [InlineDiffRowType.Context, 1, 1, 'a'],
    [InlineDiffRowType.Deletion, 2, null, 'o1'],
    [InlineDiffRowType.Deletion, 3, null, 'o2'],
    [InlineDiffRowType.Insertion, null, 2, 'n1'],
    [InlineDiffRowType.Insertion, null, 3, 'n2'],
    [InlineDiffRowType.Context, 4, 4, 'b'],
    [InlineDiffRowType.Deletion, 5, null, 'p1'],
    [InlineDiffRowType.Insertion, null, 5, 'q1'],
    [InlineDiffRowType.Context, 6, 6, 'c'],
  ])
})

test('getInlineDiffRows orders deletions before insertions for an uneven replacement of 3 deleted and 5 inserted lines', (): void => {
  const rows = getInlineDiffRows('a\no1\no2\no3\nz', 'a\nn1\nn2\nn3\nn4\nn5\nz')
  expect(summarizeRows(rows)).toStrictEqual([
    [InlineDiffRowType.Context, 1, 1, 'a'],
    [InlineDiffRowType.Deletion, 2, null, 'o1'],
    [InlineDiffRowType.Deletion, 3, null, 'o2'],
    [InlineDiffRowType.Deletion, 4, null, 'o3'],
    [InlineDiffRowType.Insertion, null, 2, 'n1'],
    [InlineDiffRowType.Insertion, null, 3, 'n2'],
    [InlineDiffRowType.Insertion, null, 4, 'n3'],
    [InlineDiffRowType.Insertion, null, 5, 'n4'],
    [InlineDiffRowType.Insertion, null, 6, 'n5'],
    [InlineDiffRowType.Context, 5, 7, 'z'],
  ])
})

test('getInlineDiffRows marks the line of an empty left side as deleted and all right lines as inserted', (): void => {
  expect(getInlineDiffRows('', 'abc\n')).toStrictEqual([getDeletionRow(1, ''), getInsertionRow(1, 'abc'), getInsertionRow(2, '')])
})

test('getInlineDiffRows marks all left lines as deleted and the line of an empty right side as inserted', (): void => {
  expect(getInlineDiffRows('abc\n', '')).toStrictEqual([getDeletionRow(1, 'abc'), getDeletionRow(2, ''), getInsertionRow(1, '')])
})

test('getInlineDiffRows keeps two empty sides unchanged', (): void => {
  expect(getInlineDiffRows('', '')).toStrictEqual([getContextRow(1, 1, '')])
})

test('getInlineDiffRows reuses the rows for the same content', (): void => {
  const rows = getInlineDiffRows('a\nb', 'a\nc')
  expect(getInlineDiffRows('a\nb', 'a\nc')).toBe(rows)
  expect(getInlineDiffRows('a\nb', 'a\nc', true)).not.toBe(rows)
})
