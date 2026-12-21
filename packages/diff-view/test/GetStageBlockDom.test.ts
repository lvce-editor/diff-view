import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getHunkActionsDom } from '../src/parts/GetHunkActionsDom/GetHunkActionsDom.ts'
import { getRevertBlockDom } from '../src/parts/GetRevertBlockDom/GetRevertBlockDom.ts'
import { getStageBlockDom } from '../src/parts/GetStageBlockDom/GetStageBlockDom.ts'

test('getStageBlockDom renders an icon-only button that carries its hunk index', (): void => {
  expect(getStageBlockDom(2)).toStrictEqual({
    ariaLabel: 'Stage Block',
    childCount: 0,
    className: ClassNames.DiffEditorStageBlock,
    name: 'stageBlock:2',
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: 'Stage Block',
    type: VirtualDomElements.Button,
  })
})

test('getHunkActionsDom renders revert and stage buttons for a hunk row', (): void => {
  expect(getHunkActionsDom(1)).toStrictEqual([getRevertBlockDom(1), getStageBlockDom(1)])
})

test('getHunkActionsDom renders nothing for rows outside a hunk', (): void => {
  expect(getHunkActionsDom(undefined)).toStrictEqual([])
})
