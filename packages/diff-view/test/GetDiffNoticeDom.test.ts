import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffNoticeDom } from '../src/parts/GetDiffNoticeDom/GetDiffNoticeDom.ts'

test('getDiffNoticeDom renders a binary notice with an Open File button and no Compute Anyway button', (): void => {
  expect(getDiffNoticeDom('binary', 50, 5000)).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.DiffComputationNotice,
      role: 'status',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffComputationNoticeMessage,
      type: VirtualDomElements.Div,
    },
    text('Binary files differ'),
    {
      childCount: 1,
      className: ClassNames.DiffComputationNoticeButton,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      type: VirtualDomElements.Button,
    },
    text('Open File'),
  ])
})
