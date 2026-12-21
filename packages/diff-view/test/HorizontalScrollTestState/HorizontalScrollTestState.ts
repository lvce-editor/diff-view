import type { DiffViewState } from '../../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../../src/parts/CreateDefaultState/CreateDefaultState.ts'

// Gutter: 9 + 28 = 37px, so each pane shows 263px of rows. A 100 character line is 100 * 10 + 2 * 12 = 1024px wide.
export const createHorizontalScrollState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    charWidth: 10,
    contentLeft: `short\n${'a'.repeat(100)}`,
    contentRight: `short\n${'b'.repeat(100)}`,
    gutterWidthVariable: 9,
    leftWidth: 300,
    lineNumbers: true,
    rightWidth: 300,
    totalLineCountLeft: 2,
    totalLineCountRight: 2,
    width: 601,
    x: 0,
    ...overrides,
  }
}
