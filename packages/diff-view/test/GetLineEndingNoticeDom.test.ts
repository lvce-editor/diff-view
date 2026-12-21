import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getLineEndingNoticeDom } from '../src/parts/GetLineEndingNoticeDom/GetLineEndingNoticeDom.ts'

test('getLineEndingNoticeDom renders the notice text in a notice element', (): void => {
  expect(getLineEndingNoticeDom('Only line endings differ (LF → CRLF)')).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.DiffLineEndingNotice,
      type: VirtualDomElements.Div,
    },
    text('Only line endings differ (LF → CRLF)'),
  ])
})
