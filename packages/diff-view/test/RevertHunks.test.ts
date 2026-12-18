import { expect, test } from '@jest/globals'
import type { Hunk } from '../src/parts/Hunk/Hunk.ts'
import { revertHunks } from '../src/parts/RevertHunks/RevertHunks.ts'

const hunk = (overrides: Partial<Hunk>): Hunk => ({
  changeEnd: 0,
  changeStart: 0,
  leftEnd: 0,
  leftStart: 0,
  rightEnd: 0,
  rightStart: 0,
  ...overrides,
})

test('revertHunks removes an inserted block', (): void => {
  const result = revertHunks('a\nc', 'a\nb\nc', [hunk({ leftEnd: 1, leftStart: 1, rightEnd: 2, rightStart: 1 })])
  expect(result).toBe('a\nc')
})

test('revertHunks restores a deleted block on the first line', (): void => {
  const result = revertHunks('x\na', 'a', [hunk({ leftEnd: 1, leftStart: 0, rightEnd: 0, rightStart: 0 })])
  expect(result).toBe('x\na')
})

test('revertHunks restores a deleted block on the last line', (): void => {
  const result = revertHunks('a\nz', 'a', [hunk({ leftEnd: 2, leftStart: 1, rightEnd: 1, rightStart: 1 })])
  expect(result).toBe('a\nz')
})

test('revertHunks replaces a changed last line with the original text', (): void => {
  const result = revertHunks('a\nold', 'a\nnew', [hunk({ leftEnd: 2, leftStart: 1, rightEnd: 2, rightStart: 1 })])
  expect(result).toBe('a\nold')
})

test('revertHunks handles an empty modified file', (): void => {
  const result = revertHunks('', 'x', [hunk({ leftEnd: 1, leftStart: 0, rightEnd: 1, rightStart: 0 })])
  expect(result).toBe('')
})

test('revertHunks restores a whole file when the original side is empty', (): void => {
  const result = revertHunks('a\nb', '', [hunk({ leftEnd: 2, leftStart: 0, rightEnd: 1, rightStart: 0 })])
  expect(result).toBe('a\nb')
})

test('revertHunks applies several hunks without shifting their indices', (): void => {
  const result = revertHunks('one\ntwo\nthree\nfour', 'ONE\ntwo\nTHREE\nfour\nextra', [
    hunk({ leftEnd: 1, leftStart: 0, rightEnd: 1, rightStart: 0 }),
    hunk({ leftEnd: 3, leftStart: 2, rightEnd: 3, rightStart: 2 }),
    hunk({ leftEnd: 4, leftStart: 4, rightEnd: 5, rightStart: 4 }),
  ])
  expect(result).toBe('one\ntwo\nthree\nfour')
})

test('revertHunks returns the modified content when there are no hunks', (): void => {
  expect(revertHunks('a', 'b', [])).toBe('b')
})
