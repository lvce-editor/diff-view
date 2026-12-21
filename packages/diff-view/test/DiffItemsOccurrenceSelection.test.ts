import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { selectWordRight } from '../src/parts/SelectWord/SelectWord.ts'
import { setSelection } from '../src/parts/SetSelection/SetSelection.ts'

const base = {
  ...createDefaultState(),
  contentLeft: 'alpha beta alpha',
  contentRight: 'alpha beta alpha',
}

test('isEqual reports a change of the selected word even when the selection rectangle count stays the same', (): void => {
  const word = selectWordRight(base, 0, 2)
  // "alpha " is not a word, but it is one selection rectangle like "alpha", so only the occurrence comparison sees the change.
  expect(isEqual(word, setSelection(word, 0, 6))).toBe(false)
  expect(isEqual(word, selectWordRight(base, 0, 8))).toBe(false)
})

test('isEqual keeps the same occurrence selection as equal', (): void => {
  const word = selectWordRight(base, 0, 2)
  expect(isEqual(word, word)).toBe(true)
})
