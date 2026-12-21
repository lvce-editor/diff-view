import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { revealFirstChange } from '../src/parts/RevealFirstChange/RevealFirstChange.ts'

const lineCount = 100

// 600px at 20px per row shows 30 rows, so a third of the viewport is 10 rows of context.
const viewportHeight = 600

const createState = (changedRow: number): DiffViewState => {
  const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index}`)
  const linesRight = linesLeft.map((line, index) => (index === changedRow ? `changed ${index}` : line))
  const inlineChanges = []
  for (let index = 0; index < changedRow; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  inlineChanges.push({ leftIndex: changedRow, rightIndex: changedRow, type: 2 }, { leftIndex: changedRow, rightIndex: changedRow, type: 1 })
  for (let index = changedRow + 1; index < lineCount; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  return {
    ...createDefaultState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    height: viewportHeight,
    inlineChanges,
    totalLineCount: lineCount,
    totalLineCountLeft: lineCount,
    totalLineCountRight: lineCount,
  }
}

test('revealFirstChange scrolls a distant first change into view with a third of the viewport above it', (): void => {
  const state = createState(50)
  const result = revealFirstChange(state)
  expect(result).toMatchObject({
    maxLineY: 70,
    minLineY: 40,
  })
})

test('revealFirstChange keeps the top of the file when the first change is near the top', (): void => {
  const state = createState(2)
  expect(revealFirstChange(state)).toBe(state)
})

test('revealFirstChange does not scroll when the first change is already in the first screen', (): void => {
  const state = createState(25)
  expect(revealFirstChange(state)).toBe(state)
})

test('revealFirstChange clamps the context at the end of the file', (): void => {
  const state = createState(95)
  const result = revealFirstChange(state)
  expect(result).toMatchObject({
    maxLineY: 100,
    minLineY: 70,
  })
})

test('revealFirstChange keeps the state unchanged when there are no changes', (): void => {
  const state = { ...createDefaultState(), contentLeft: 'a', contentRight: 'a', inlineChanges: [] }
  expect(revealFirstChange(state)).toBe(state)
})
