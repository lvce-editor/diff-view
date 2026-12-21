import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import { getHighlightedTokensDom } from '../src/parts/GetHighlightedTokensDom/GetHighlightedTokensDom.ts'

const span = (className: string, childCount = 1): object => ({
  childCount,
  className,
  type: VirtualDomElements.Span,
})

test('getHighlightedTokensDom renders tokens unchanged without ranges', (): void => {
  expect(
    getHighlightedTokensDom([
      { text: 'const', type: 'Token Keyword' },
      { text: ' x', type: '' },
    ]),
  ).toStrictEqual({
    childCount: 2,
    dom: [span('Token Keyword'), text('const'), text(' x')],
  })
})

test('getHighlightedTokensDom wraps plain text matches', (): void => {
  expect(
    getHighlightedTokensDom(
      [{ text: 'one alpha two alpha', type: '' }],
      [
        { className: 'DiffSearchMatch DiffSearchMatchCurrent', end: 9, start: 4 },
        { className: 'DiffSearchMatch', end: 19, start: 14 },
      ],
    ),
  ).toStrictEqual({
    childCount: 4,
    dom: [text('one '), span('DiffSearchMatch DiffSearchMatchCurrent'), text('alpha'), text(' two '), span('DiffSearchMatch'), text('alpha')],
  })
})

test('getHighlightedTokensDom wraps a match that spans several tokens in one element', (): void => {
  expect(
    getHighlightedTokensDom(
      [
        { text: 'const', type: 'Token Keyword' },
        { text: ' alpha', type: '' },
      ],
      [{ className: 'DiffSearchMatch', end: 8, start: 3 }],
    ),
  ).toStrictEqual({
    childCount: 3,
    dom: [span('Token Keyword'), text('con'), span('DiffSearchMatch', 2), span('Token Keyword'), text('st'), text(' al'), text('pha')],
  })
})

test('getHighlightedTokensDom keeps adjacent matches separate', (): void => {
  expect(
    getHighlightedTokensDom(
      [{ text: 'aaaa', type: '' }],
      [
        { className: 'DiffSearchMatch', end: 2, start: 0 },
        { className: 'DiffSearchMatch', end: 4, start: 2 },
      ],
    ),
  ).toStrictEqual({
    childCount: 2,
    dom: [span('DiffSearchMatch'), text('aa'), span('DiffSearchMatch'), text('aa')],
  })
})
