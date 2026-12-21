import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getScrollBarDom } from '../src/parts/GetScrollBarDom/GetScrollBarDom.ts'

test('getScrollBarDom renders the scrollbar track and thumb', (): void => {
  expect(getScrollBarDom()).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.DiffScrollBar,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffScrollBarTrack,
      name: 'scrollBarTrack',
      onPointerDown: DomEventListenerFunctions.HandleScrollBarPointerDown,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffScrollBarThumb,
      name: 'scrollBarThumb',
      onPointerDown: DomEventListenerFunctions.HandleScrollBarPointerDown,
      type: VirtualDomElements.Div,
    },
  ])
})

test('getScrollBarDom renders search markers inside the track', (): void => {
  const result = getScrollBarDom([0, 400])
  expect(result).toHaveLength(5)
  expect(result[1].childCount).toBe(2)
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'DiffScrollBarSearchMarker DiffScrollBarSearchMarker-0',
    type: VirtualDomElements.Div,
  })
  expect(result[3].className).toBe('DiffScrollBarSearchMarker DiffScrollBarSearchMarker-400')
  expect(result[4].className).toBe(ClassNames.DiffScrollBarThumb)
})
