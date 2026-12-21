import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffSearchHeaderDom } from '../src/parts/GetDiffSearchHeaderDom/GetDiffSearchHeaderDom.ts'

test('getDiffSearchHeaderDom renders search header with match count', (): void => {
  const result = getDiffSearchHeaderDom('beta', 1, 2)
  expect(result).toHaveLength(5)
  expect(result[0]).toStrictEqual({
    childCount: 1,
    className: ClassNames.DiffSearchHeader,
    type: VirtualDomElements.Div,
  })
  expect(result[1]).toStrictEqual({
    childCount: 2,
    className: 'DiffSearchWidget',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: ClassNames.DiffSearchInput,
    inputType: 'search',
    onInput: DomEventListenerFunctions.HandleSearchInput,
    placeholder: expect.any(String),
    type: VirtualDomElements.Input,
    value: 'beta',
  })
  expect(result[3]).toStrictEqual({
    childCount: 1,
    className: 'DiffSearchMatchCount',
    type: VirtualDomElements.Div,
  })
  expect(result[4]).toStrictEqual(text('2 of 2'))
})

test('getDiffSearchHeaderDom shows no results class when query has no matches', (): void => {
  const result = getDiffSearchHeaderDom('xyz', -1, 0)
  expect(result[1]?.className).toBe('DiffSearchWidget DiffSearchWidgetNoResults')
  expect(result[4]?.text).toBe('0 of 0')
})

test('getDiffSearchHeaderDom handles empty query', (): void => {
  const result = getDiffSearchHeaderDom('', -1, 0)
  expect(result[1]?.className).toBe('DiffSearchWidget')
  expect(result[2]?.value).toBe('')
})

test('getDiffSearchHeaderDom handles empty content', (): void => {
  const result = getDiffSearchHeaderDom('test', -1, 0)
  expect(result[4]?.text).toBe('0 of 0')
})

test('getDiffSearchHeaderDom shows the current match number', (): void => {
  const result = getDiffSearchHeaderDom('alpha', 0, 3)
  expect(result[4]?.text).toBe('1 of 3')
})
