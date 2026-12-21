import { expect, test } from '@jest/globals'
import { text } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'

const notice = 'Only line endings differ (LF → CRLF)'

test('getDiffEditorVirtualDom adds a notice child to the side-by-side root when a notice is set', (): void => {
  const withoutNotice = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'alpha\nbeta',
    contentRight: 'alpha\nbeta',
    maxLineY: 2,
    totalLineCount: 2,
  })
  const withNotice = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'alpha\nbeta',
    contentRight: 'alpha\nbeta',
    lineEndingNotice: notice,
    maxLineY: 2,
    totalLineCount: 2,
  })

  expect(withoutNotice[0]).toMatchObject({ childCount: 5 })
  expect(withNotice).toHaveLength(withoutNotice.length + 2)
  expect(withNotice[0]).toMatchObject({ childCount: 6 })
  expect(withNotice[1]).toStrictEqual({ childCount: 1, className: ClassNames.DiffLineEndingNotice, type: expect.any(Number) })
  expect(withNotice[2]).toStrictEqual(text(notice))
})

test('getDiffEditorVirtualDom adds the notice to the inline root', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'alpha\nbeta',
    contentRight: 'alpha\nbeta',
    diffMode: 'inline',
    lineEndingNotice: notice,
    maxLineY: 2,
    totalLineCount: 2,
  })

  expect(result[1]).toStrictEqual({ childCount: 1, className: ClassNames.DiffLineEndingNotice, type: expect.any(Number) })
})
