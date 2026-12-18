import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffCss/DiffCss.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'

test.each([
  ['charWidth', 10],
  ['fontFamily', 'serif'],
  ['fontSize', 18],
  ['itemHeight', 30],
  ['letterSpacing', 1],
])('isEqual returns false when %s changes', (key, value): void => {
  const state = createDefaultState()
  expect(isEqual(state, { ...state, [key]: value })).toBe(false)
})

test('renderCss exposes the font size and letter spacing to diff rows', (): void => {
  const oldState = createDefaultState()
  const newState = { ...oldState, fontSize: 18, letterSpacing: 0.5 }

  const css = renderCss(oldState, newState)[2]

  expect(css).toContain('--DiffFontSize: 18px;')
  expect(css).toContain('--DiffLetterSpacing: 0.5px;')
  expect(css).toContain('font-size: var(--DiffFontSize, 12px);')
  expect(css).toContain('letter-spacing: var(--DiffLetterSpacing, 0px);')
})
