import { expect, test } from '@jest/globals'
import { text } from '@lvce-editor/virtual-dom-worker'
import { getLineNumberDom } from '../src/parts/GetLineNumberDom/GetLineNumberDom.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

test('getLineNumberDom omits the +/- indicator when renderIndicators is false', (): void => {
  expect(getLineNumberDom(3, VisibleLineType.Added)).toHaveLength(4)
  expect(getLineNumberDom(3, VisibleLineType.Added, false)).toStrictEqual([expect.objectContaining({ childCount: 1 }), text('3')])
})

test('getLineNumberDom keeps the indicator by default', (): void => {
  expect(getLineNumberDom(3, VisibleLineType.Removed)).toStrictEqual(getLineNumberDom(3, VisibleLineType.Removed, true))
})
