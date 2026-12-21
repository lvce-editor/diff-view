import { expect, test } from '@jest/globals'
import { getInlineDiffLineNumberText } from '../src/parts/GetInlineDiffLineNumberText/GetInlineDiffLineNumberText.ts'
import { InlineDiffRowType } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'

test('getInlineDiffLineNumberText leaves absent line numbers blank', (): void => {
  expect(
    getInlineDiffLineNumberText({
      lineNumberLeft: 4,
      lineNumberRight: null,
      text: 'removed',
      type: InlineDiffRowType.Deletion,
    }),
  ).toStrictEqual({ left: '4', right: '' })

  expect(
    getInlineDiffLineNumberText({
      lineNumberLeft: null,
      lineNumberRight: 5,
      text: 'inserted',
      type: InlineDiffRowType.Insertion,
    }),
  ).toStrictEqual({ left: '', right: '5' })
})

test('getInlineDiffLineNumberText keeps original and modified numbers separate', (): void => {
  expect(
    getInlineDiffLineNumberText({
      lineNumberLeft: 88,
      lineNumberRight: 85,
      text: 'context',
      type: InlineDiffRowType.Context,
    }),
  ).toStrictEqual({ left: '88', right: '85' })
})

test('getInlineDiffLineNumberText hides line numbers for decorator rows', (): void => {
  expect(
    getInlineDiffLineNumberText({
      lineNumberLeft: null,
      lineNumberRight: null,
      text: 'Accept current change | Accept incoming change | Accept both',
      type: InlineDiffRowType.GitButtons,
    }),
  ).toStrictEqual({ left: '', right: '' })

  expect(
    getInlineDiffLineNumberText({
      lineNumberLeft: null,
      lineNumberRight: null,
      text: 'Incoming Change',
      type: InlineDiffRowType.IncomingChange,
    }),
  ).toStrictEqual({ left: '', right: '' })
})
