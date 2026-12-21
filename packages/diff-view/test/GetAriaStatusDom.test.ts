import { expect, test } from '@jest/globals'
import { AriaLive, AriaRoles, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getAriaStatusDom } from '../src/parts/GetAriaStatusDom/GetAriaStatusDom.ts'

test('getAriaStatusDom renders a polite status region with the announcement', (): void => {
  expect(getAriaStatusDom('Change 1 of 2')).toStrictEqual([
    {
      ariaLive: AriaLive.Polite,
      childCount: 1,
      className: ClassNames.DiffEditorAriaStatus,
      role: AriaRoles.Status,
      type: VirtualDomElements.Div,
    },
    text('Change 1 of 2'),
  ])
})

test('getAriaStatusDom keeps the region when there is nothing to announce', (): void => {
  expect(getAriaStatusDom('')).toHaveLength(2)
})
