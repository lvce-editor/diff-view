import { expect, test } from '@jest/globals'
import type { InlineDiffRow } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'
import type { Hunk } from '../src/parts/Hunk/Hunk.ts'
import { getInlineRevertRows } from '../src/parts/GetInlineRevertRows/GetInlineRevertRows.ts'
import { InlineDiffRowType } from '../src/parts/InlineDiffRowType/InlineDiffRowType.ts'

test('getInlineRevertRows maps deleted and inserted rows to their hunks', (): void => {
  const rows: readonly InlineDiffRow[] = [
    { lineNumberLeft: 1, lineNumberRight: 1, text: 'a', type: InlineDiffRowType.Context },
    { lineNumberLeft: 2, lineNumberRight: null, text: 'old', type: InlineDiffRowType.Deletion },
    { lineNumberLeft: null, lineNumberRight: 2, text: 'new', type: InlineDiffRowType.Insertion },
    { lineNumberLeft: 3, lineNumberRight: 3, text: 'c', type: InlineDiffRowType.Context },
    { lineNumberLeft: null, lineNumberRight: 4, text: 'extra', type: InlineDiffRowType.Insertion },
  ]
  const hunks: readonly Hunk[] = [
    { changeEnd: 3, changeStart: 1, leftEnd: 2, leftStart: 1, rightEnd: 2, rightStart: 1 },
    { changeEnd: 5, changeStart: 4, leftEnd: 3, leftStart: 3, rightEnd: 4, rightStart: 3 },
  ]

  expect(getInlineRevertRows(rows, hunks)).toStrictEqual([undefined, 0, 0, undefined, 1])
})

test('getInlineRevertRows maps grouped deletions and insertions of one replaced block to the same hunk', (): void => {
  const rows: readonly InlineDiffRow[] = [
    { lineNumberLeft: 1, lineNumberRight: 1, text: 'a', type: InlineDiffRowType.Context },
    { lineNumberLeft: 2, lineNumberRight: null, text: 'o1', type: InlineDiffRowType.Deletion },
    { lineNumberLeft: 3, lineNumberRight: null, text: 'o2', type: InlineDiffRowType.Deletion },
    { lineNumberLeft: null, lineNumberRight: 2, text: 'n1', type: InlineDiffRowType.Insertion },
    { lineNumberLeft: null, lineNumberRight: 3, text: 'n2', type: InlineDiffRowType.Insertion },
    { lineNumberLeft: 4, lineNumberRight: 4, text: 'z', type: InlineDiffRowType.Context },
  ]
  const hunks: readonly Hunk[] = [{ changeEnd: 5, changeStart: 1, leftEnd: 3, leftStart: 1, rightEnd: 3, rightStart: 1 }]

  expect(getInlineRevertRows(rows, hunks)).toStrictEqual([undefined, 0, 0, 0, 0, undefined])
})
