import { expect, test } from '@jest/globals'
import { DiffWorker } from '@lvce-editor/rpc-registry'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffState } from '../src/parts/GetInlineDiffState/GetInlineDiffState.ts'
import { getScrollState } from '../src/parts/GetScrollState/GetScrollState.ts'

const None = 0
const Insertion = 1
const Deletion = 2

// Every case shares 40 unchanged rows between its hunks.
const SHARED_ROW_COUNT = 40

const unchangedRows = (leftStart: number, rightStart: number): InlineDiffChange[] => {
  return Array.from({ length: SHARED_ROW_COUNT }, (_, index) => ({ leftIndex: leftStart + index, rightIndex: rightStart + index, type: None }))
}

const insertedRows = (rightStart: number, count: number): InlineDiffChange[] => {
  return Array.from({ length: count }, (_, index) => ({ leftIndex: -1, rightIndex: rightStart + index, type: Insertion }))
}

const deletedRows = (leftStart: number, count: number): InlineDiffChange[] => {
  return Array.from({ length: count }, (_, index) => ({ leftIndex: leftStart + index, rightIndex: -1, type: Deletion }))
}

// Same shape the diff worker emits for a changed block: paired rows are a deletion followed by an insertion.
const changedBlock = (leftStart: number, leftCount: number, rightStart: number, rightCount: number): InlineDiffChange[] => {
  const pairedCount = Math.min(leftCount, rightCount)
  const changes: InlineDiffChange[] = []
  for (let index = 0; index < pairedCount; index++) {
    changes.push({ leftIndex: leftStart + index, rightIndex: rightStart + index, type: Deletion })
    changes.push({ leftIndex: leftStart + index, rightIndex: rightStart + index, type: Insertion })
  }
  changes.push(...deletedRows(leftStart + pairedCount, leftCount - pairedCount))
  changes.push(...insertedRows(rightStart + pairedCount, rightCount - pairedCount))
  return changes
}

const sharedLines = (from: number, to: number): string[] => {
  return Array.from({ length: to - from + 1 }, (_, index) => `shared ${from + index}`)
}

const HEIGHT = 600
const ITEM_HEIGHT = 20
const MINIMUM_SLIDER_SIZE = 30

// Each case has more aligned rows than either raw line count, because an earlier hunk adds rows on one side
// while the last hunk adds rows on the other side. Scroll height must follow the aligned rows.
test('side-by-side total covers aligned filler rows when the last hunk deletes more lines', async () => {
  const contentLeft = [...sharedLines(1, 80), 'gone 1', 'gone 2', 'gone 3'].join('\n')
  const contentRight = [...sharedLines(1, 40), 'added 1', 'added 2', 'added 3', ...sharedLines(41, 80), 'kept last'].join('\n')
  // 40 shared rows, 3 inserted rows (filler on the left), 40 shared rows, then 1 paired row and 2 deletion-only rows.
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => [...unchangedRows(0, 0), ...insertedRows(40, 3), ...unchangedRows(40, 43), ...changedBlock(80, 3, 83, 1)],
  })
  const { totalLineCount } = await getInlineDiffState(contentLeft, contentRight, 'side-by-side')
  // Raw line counts are 83 (left) and 84 (right); the aligned display has 40 + 3 + 40 + 3 rows.
  expect(totalLineCount).toBe(86)
  const scroll = getScrollState(HEIGHT, ITEM_HEIGHT, totalLineCount, MINIMUM_SLIDER_SIZE, Number.MAX_SAFE_INTEGER)
  expect(scroll.finalDeltaY).toBe(86 * ITEM_HEIGHT - HEIGHT)
  expect(scroll.deltaY).toBe(scroll.finalDeltaY)
  expect(scroll.maxLineY).toBe(86)
  expect(scroll.scrollBarHeight).toBe(Math.max((HEIGHT / (86 * ITEM_HEIGHT)) * HEIGHT, MINIMUM_SLIDER_SIZE))
  expect(mockRpc.invocations).toHaveLength(1)
})

test('side-by-side total covers aligned filler rows when the last hunk inserts more lines', async () => {
  const contentLeft = [...sharedLines(1, 80), 'old tail'].join('\n')
  const contentRight = [...sharedLines(1, 80), 'new tail 1', 'new tail 2', 'new tail 3'].join('\n')
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => [...unchangedRows(0, 0), ...deletedRows(40, 3), ...unchangedRows(43, 40), ...changedBlock(83, 1, 80, 3)],
  })
  const { totalLineCount } = await getInlineDiffState(contentLeft, contentRight, 'side-by-side')
  // Raw line counts are 84 (left) and 83 (right); the aligned display has 40 + 3 + 40 + 3 rows.
  expect(totalLineCount).toBe(86)
  const scroll = getScrollState(HEIGHT, ITEM_HEIGHT, totalLineCount, MINIMUM_SLIDER_SIZE, Number.MAX_SAFE_INTEGER)
  expect(scroll.finalDeltaY).toBe(86 * ITEM_HEIGHT - HEIGHT)
  expect(scroll.scrollBarHeight).toBe(Math.max((HEIGHT / (86 * ITEM_HEIGHT)) * HEIGHT, MINIMUM_SLIDER_SIZE))
  expect(mockRpc.invocations).toHaveLength(1)
})

test('side-by-side total covers a block moved to the end of the file', async () => {
  const movedFunction = ['function moved() {', '  return 42', '}']
  const contentLeft = [...movedFunction, ...sharedLines(1, 40)].join('\n')
  const contentRight = [...sharedLines(1, 40), ...movedFunction].join('\n')
  // Raw line counts are 43 on both sides; the aligned display has 3 deletion-only rows, 40 shared rows and 3 insertion-only rows.
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async () => [...deletedRows(0, 3), ...unchangedRows(3, 0), ...insertedRows(40, 3)],
  })
  const { totalLineCount } = await getInlineDiffState(contentLeft, contentRight, 'side-by-side')
  expect(totalLineCount).toBe(46)
  const scroll = getScrollState(HEIGHT, ITEM_HEIGHT, totalLineCount, MINIMUM_SLIDER_SIZE, Number.MAX_SAFE_INTEGER)
  expect(scroll.finalDeltaY).toBe(46 * ITEM_HEIGHT - HEIGHT)
  expect(scroll.maxLineY).toBe(46)
  expect(mockRpc.invocations).toHaveLength(1)
})
