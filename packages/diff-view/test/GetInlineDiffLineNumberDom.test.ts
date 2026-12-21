import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getInlineDiffLineNumberDom } from '../src/parts/GetInlineDiffLineNumberDom/GetInlineDiffLineNumberDom.ts'
import { InlineDiffRowType } from '../src/parts/GetInlineDiffRows/GetInlineDiffRows.ts'

test('getInlineDiffLineNumberDom renders original and modified numbers in two columns', (): void => {
  const row = { lineNumberLeft: 88, lineNumberRight: 85, text: 'context', type: InlineDiffRowType.Context }

  expect(getInlineDiffLineNumberDom(row)).toStrictEqual([
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberRow}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('88'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('85'),
  ])
})

test('getInlineDiffLineNumberDom leaves the column for an absent side empty', (): void => {
  const row = { lineNumberLeft: 4, lineNumberRight: null, text: 'removed', type: InlineDiffRowType.Deletion }
  const nodes = getInlineDiffLineNumberDom(row)

  expect(nodes[2]).toStrictEqual(text('4'))
  expect(nodes[4]).toStrictEqual(text(''))
  expect(nodes[0].className).toBe(
    `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberDeletion} ${ClassNames.DiffEditorLineNumberRow}`,
  )
})

test('getInlineDiffLineNumberDom childCounts cover every node it returns', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: 1, text: 'same', type: InlineDiffRowType.Context }
  const nodes = getInlineDiffLineNumberDom(row)

  // The row's childCount must account for its two column nodes, and each column for its text node.
  expect(nodes[0].childCount).toBe(2)
  expect(nodes[1].childCount).toBe(1)
  expect(nodes[3].childCount).toBe(1)
  expect(nodes).toHaveLength(5)
})

test('getInlineDiffLineNumberDom renders no numbers for decorator rows', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: null, text: 'Incoming Change', type: InlineDiffRowType.IncomingChange }
  const nodes = getInlineDiffLineNumberDom(row)

  expect(nodes[0].className).toBe(`${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberMeta} ${ClassNames.DiffEditorLineNumberRow}`)
  expect(nodes[2]).toStrictEqual(text(''))
  expect(nodes[4]).toStrictEqual(text(''))
})
