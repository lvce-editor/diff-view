import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getHunkMarginDom } from '../src/parts/GetHunkMarginDom/GetHunkMarginDom.ts'

test('getHunkMarginDom places the Revert and Stage buttons of each hunk on its first visible row', (): void => {
  const dom = getHunkMarginDom([undefined, 0, undefined, 1])

  expect(dom[0]).toStrictEqual({ childCount: 4, className: ClassNames.DiffEditorHunkMargin, type: VirtualDomElements.Div })
  expect(dom.slice(1)).toStrictEqual([
    expect.objectContaining({ className: `${ClassNames.DiffEditorRevertBlock} DiffEditorHunkRow-1`, name: 'revertBlock:0' }),
    expect.objectContaining({ className: `${ClassNames.DiffEditorStageBlock} DiffEditorHunkRow-1`, name: 'stageBlock:0' }),
    expect.objectContaining({ className: `${ClassNames.DiffEditorRevertBlock} DiffEditorHunkRow-3`, name: 'revertBlock:1' }),
    expect.objectContaining({ className: `${ClassNames.DiffEditorStageBlock} DiffEditorHunkRow-3`, name: 'stageBlock:1' }),
  ])
})

test('getHunkMarginDom is an empty column when no row carries a hunk', (): void => {
  expect(getHunkMarginDom([undefined, undefined])).toStrictEqual([
    { childCount: 0, className: ClassNames.DiffEditorHunkMargin, type: VirtualDomElements.Div },
  ])
})
