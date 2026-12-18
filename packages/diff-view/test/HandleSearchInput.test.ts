import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSearchInput } from '../src/parts/HandleSearchInput/HandleSearchInput.ts'

test('handleSearchInput updates the search query', async (): Promise<void> => {
  const state = createDefaultState()
  const result = await handleSearchInput(state, 'test')
  expect(result.searchQuery).toBe('test')
})

test('handleSearchInput sets an empty search query', async (): Promise<void> => {
  const state = createDefaultState()
  const result = await handleSearchInput(state, '')
  expect(result.searchQuery).toBe('')
})

test('handleSearchInput selects the first match from the top of the viewport and reveals it', async (): Promise<void> => {
  const lines = Array.from({ length: 2500 }, (_, index) => (index === 10 || index === 1999 ? 'needle' : `line ${index}`))
  const state = {
    ...createDefaultState(),
    contentRight: lines.join('\n'),
    deltaY: 500 * 20,
    height: 400,
    itemHeight: 20,
    maxLineY: 520,
    minLineY: 500,
    renderModeLeft: 'image' as const,
    scrollBarActive: true,
    searchMatchIndex: 1,
    searchVisible: true,
    totalLineCount: 2500,
    totalLineCountRight: 2500,
  }
  const result = await handleSearchInput(state, 'needle')
  expect(result.searchMatchIndex).toBe(1)
  expect(result.minLineY).toBeLessThanOrEqual(1999)
  expect(result.maxLineY).toBeGreaterThan(1999)
})

test('handleSearchInput resets the match index when nothing matches', async (): Promise<void> => {
  const state = {
    ...createDefaultState(),
    contentRight: 'alpha',
    searchMatchIndex: 3,
    searchVisible: true,
  }
  const result = await handleSearchInput(state, 'missing')
  expect(result.searchMatchIndex).toBe(0)
})
