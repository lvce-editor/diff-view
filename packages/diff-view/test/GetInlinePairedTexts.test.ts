import { expect, test } from '@jest/globals'
import type { InlineDiffRow } from '../src/parts/InlineDiffRow/InlineDiffRow.ts'
import { getInlinePairedTexts } from '../src/parts/GetInlinePairedTexts/GetInlinePairedTexts.ts'
import { InlineDiffRowType } from '../src/parts/InlineDiffRowType/InlineDiffRowType.ts'

const context = (text: string): InlineDiffRow => ({ lineNumberLeft: 1, lineNumberRight: 1, text, type: InlineDiffRowType.Context })
const deletion = (text: string): InlineDiffRow => ({ lineNumberLeft: 1, lineNumberRight: null, text, type: InlineDiffRowType.Deletion })
const insertion = (text: string): InlineDiffRow => ({ lineNumberLeft: null, lineNumberRight: 1, text, type: InlineDiffRowType.Insertion })

test('getInlinePairedTexts pairs a deleted row with the following inserted row', (): void => {
  expect(getInlinePairedTexts([context('a'), deletion('cat'), insertion('cut'), context('b')])).toStrictEqual([undefined, 'cut', 'cat', undefined])
})

test('getInlinePairedTexts pairs interleaved rows in order', (): void => {
  expect(getInlinePairedTexts([deletion('a1'), insertion('b1'), deletion('a2'), insertion('b2')])).toStrictEqual(['b1', 'a1', 'b2', 'a2'])
})

test('getInlinePairedTexts pairs grouped rows in order', (): void => {
  expect(getInlinePairedTexts([deletion('a1'), deletion('a2'), insertion('b1'), insertion('b2')])).toStrictEqual(['b1', 'b2', 'a1', 'a2'])
})

test('getInlinePairedTexts leaves unmatched rows unpaired', (): void => {
  expect(getInlinePairedTexts([deletion('a1'), deletion('a2'), insertion('b1')])).toStrictEqual(['b1', undefined, 'a1'])
  expect(getInlinePairedTexts([insertion('only')])).toStrictEqual([undefined])
  expect(getInlinePairedTexts([deletion('only')])).toStrictEqual([undefined])
})

test('getInlinePairedTexts does not pair rows across unchanged rows', (): void => {
  expect(getInlinePairedTexts([deletion('a'), context('same'), insertion('b')])).toStrictEqual([undefined, undefined, undefined])
})
