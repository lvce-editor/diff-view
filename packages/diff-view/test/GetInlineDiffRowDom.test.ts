import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getInlineDiffRowDom } from '../src/parts/GetInlineDiffRowDom/GetInlineDiffRowDom.ts'
import { InlineDiffRowType } from '../src/parts/InlineDiffRowType/InlineDiffRowType.ts'

test('getInlineDiffRowDom renders right-side syntax tokens for context rows', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: 1, text: 'name: Test', type: InlineDiffRowType.Context }
  const result = getInlineDiffRowDom(row, ['name', 'Token YamlPropertyName', ': ', 'Token Punctuation', 'Test', 'Token YamlPropertyValueString'])

  expect(result).toStrictEqual([
    {
      childCount: 3,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'Token YamlPropertyName',
      type: VirtualDomElements.Span,
    },
    text('name'),
    {
      childCount: 1,
      className: 'Token Punctuation',
      type: VirtualDomElements.Span,
    },
    text(': '),
    {
      childCount: 1,
      className: 'Token YamlPropertyValueString',
      type: VirtualDomElements.Span,
    },
    text('Test'),
  ])
})

test('getInlineDiffRowDom renders left-side syntax tokens for deletions without a marker', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: null, text: 'enabled: true', type: InlineDiffRowType.Deletion }
  const result = getInlineDiffRowDom(row, ['enabled', 'Token YamlPropertyName', ': ', 'Token Punctuation', 'true', 'Token LanguageConstant'])

  expect(result[0]).toStrictEqual({
    childCount: 3,
    className: ClassNames.EditorRowDeletion,
    type: VirtualDomElements.Div,
  })
  expect(result).not.toContainEqual(text('- '))
  expect(result).toContainEqual({
    childCount: 1,
    className: 'Token LanguageConstant',
    type: VirtualDomElements.Span,
  })
})

test('getInlineDiffRowDom renders plain text without a prefix when tokenization is unavailable', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: 2, text: 'added', type: InlineDiffRowType.Insertion }

  expect(getInlineDiffRowDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.EditorRowInsertion,
      type: VirtualDomElements.Div,
    },
    text('added'),
  ])
})

test('getInlineDiffRowDom keeps the row text equal to the source line for context rows', (): void => {
  const row = { lineNumberLeft: 3, lineNumberRight: 3, text: '  indented', type: InlineDiffRowType.Context }

  expect(getInlineDiffRowDom(row)).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('  indented'),
  ])
})

test('getInlineDiffRowDom renders the revert and stage actions of a hunk row before its text', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: 2, text: 'added', type: InlineDiffRowType.Insertion }
  const result = getInlineDiffRowDom(row, undefined, 3)

  expect(result[0].childCount).toBe(3)
  expect(result[1]).toMatchObject({ className: ClassNames.DiffEditorRevertBlock, name: 'revertBlock:3' })
  expect(result[2]).toMatchObject({ className: ClassNames.DiffEditorStageBlock, name: 'stageBlock:3' })
})

test('getInlineDiffRowDom highlights search matches', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: 1, text: 'one alpha', type: InlineDiffRowType.Context }
  const result = getInlineDiffRowDom(row, undefined, undefined, [{ className: 'DiffSearchMatch', end: 9, start: 4 }])

  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('one '),
    {
      childCount: 1,
      className: 'DiffSearchMatch',
      type: VirtualDomElements.Span,
    },
    text('alpha'),
  ])
})

test('getInlineDiffRowDom highlights removed characters on a paired deletion row', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: null, text: 'const value = cat', type: InlineDiffRowType.Deletion }

  expect(getInlineDiffRowDom(row, undefined, undefined, [], 'const value = cut')).toStrictEqual([
    {
      childCount: 3,
      className: ClassNames.EditorRowDeletion,
      type: VirtualDomElements.Div,
    },
    text('const value = c'),
    {
      childCount: 1,
      className: 'DiffToken--changed DiffToken--removed',
      type: VirtualDomElements.Span,
    },
    text('a'),
    text('t'),
  ])
})

test('getInlineDiffRowDom highlights inserted characters on a paired insertion row and keeps syntax classes', (): void => {
  const row = { lineNumberLeft: null, lineNumberRight: 1, text: 'let pet = dog', type: InlineDiffRowType.Insertion }
  const result = getInlineDiffRowDom(row, ['let pet = ', '', 'dog', 'Token Variable'], undefined, [], 'let pet = cat')

  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.EditorRowInsertion,
      type: VirtualDomElements.Div,
    },
    text('let pet = '),
    {
      childCount: 1,
      className: 'Token Variable DiffToken--changed DiffToken--inserted',
      type: VirtualDomElements.Span,
    },
    text('dog'),
  ])
})

test('getInlineDiffRowDom does not highlight context rows even with a paired text', (): void => {
  const row = { lineNumberLeft: 1, lineNumberRight: 1, text: 'same', type: InlineDiffRowType.Context }

  expect(getInlineDiffRowDom(row, undefined, undefined, [], 'other')).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('same'),
  ])
})
