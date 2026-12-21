import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getRevertBlockDom } from '../src/parts/GetRevertBlockDom/GetRevertBlockDom.ts'

test('getRevertBlockDom renders an icon-only button that carries its hunk index', (): void => {
  expect(getRevertBlockDom(2)).toStrictEqual({
    ariaLabel: 'Revert Block',
    childCount: 0,
    className: ClassNames.DiffEditorRevertBlock,
    name: 'revertBlock:2',
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: 'Revert Block',
    type: VirtualDomElements.Button,
  })
})
