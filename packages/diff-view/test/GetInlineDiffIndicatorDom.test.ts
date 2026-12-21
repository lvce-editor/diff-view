import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getInlineDiffIndicatorDom } from '../src/parts/GetInlineDiffIndicatorDom/GetInlineDiffIndicatorDom.ts'
import { InlineDiffRowType } from '../src/parts/InlineDiffRowType/InlineDiffRowType.ts'

const minusSign = '\u{2212}'

test('getInlineDiffIndicatorDom renders a minus sign for deletions', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: null, text: 'removed', type: InlineDiffRowType.Deletion }

  expect(getInlineDiffIndicatorDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: `${ClassNames.DiffEditorIndicator} ${ClassNames.DiffEditorIndicatorDeletion}`,
      type: VirtualDomElements.Div,
    },
    text(minusSign),
  ])
})

test('getInlineDiffIndicatorDom renders a plus sign for insertions', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: 1, text: 'added', type: InlineDiffRowType.Insertion }

  expect(getInlineDiffIndicatorDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: `${ClassNames.DiffEditorIndicator} ${ClassNames.DiffEditorIndicatorInsertion}`,
      type: VirtualDomElements.Div,
    },
    text('+'),
  ])
})

test('getInlineDiffIndicatorDom renders an empty indicator for context rows', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: 1, text: 'same', type: InlineDiffRowType.Context }

  expect(getInlineDiffIndicatorDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.DiffEditorIndicator,
      type: VirtualDomElements.Div,
    },
    text(''),
  ])
})

test('getInlineDiffIndicatorDom renders an empty indicator for meta rows', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: null, text: 'accept', type: InlineDiffRowType.GitButtons }

  expect(getInlineDiffIndicatorDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.DiffEditorIndicator,
      type: VirtualDomElements.Div,
    },
    text(''),
  ])
})
