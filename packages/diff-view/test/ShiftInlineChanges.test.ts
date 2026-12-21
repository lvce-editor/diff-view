import { expect, test } from '@jest/globals'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'
import { shiftInlineChanges } from '../src/parts/ShiftInlineChanges/ShiftInlineChanges.ts'

const { Deletion, Insertion, None } = InlineDiffChangeType

const changes: readonly InlineDiffChange[] = [
  { leftIndex: 0, rightIndex: 0, type: None },
  { leftIndex: 1, rightIndex: 1, type: Deletion },
  { leftIndex: 1, rightIndex: 1, type: Insertion },
  { leftIndex: 2, rightIndex: 2, type: None },
  { leftIndex: 3, rightIndex: 3, type: None },
]

test('shiftInlineChanges keeps the changes when an edit stays within its lines', (): void => {
  expect(shiftInlineChanges(changes, { newCount: 1, oldCount: 1, start: 2 })).toBe(changes)
})

test('shiftInlineChanges keeps an empty diff', (): void => {
  const empty: readonly InlineDiffChange[] = []
  expect(shiftInlineChanges(empty, { newCount: 2, oldCount: 1, start: 0 })).toBe(empty)
})

test('shiftInlineChanges inserts added lines and moves the following lines down', (): void => {
  // Enter in the middle of line 2 splits it into lines 2 and 3.
  expect(shiftInlineChanges(changes, { newCount: 2, oldCount: 1, start: 2 })).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: None },
    { leftIndex: 1, rightIndex: 1, type: Deletion },
    { leftIndex: 1, rightIndex: 1, type: Insertion },
    { leftIndex: 2, rightIndex: 2, type: None },
    { leftIndex: -1, rightIndex: 3, type: Insertion },
    { leftIndex: 3, rightIndex: 4, type: None },
  ])
})

test('shiftInlineChanges appends lines added at the end', (): void => {
  expect(shiftInlineChanges(changes, { newCount: 2, oldCount: 1, start: 3 }).slice(-2)).toStrictEqual([
    { leftIndex: 3, rightIndex: 3, type: None },
    { leftIndex: -1, rightIndex: 4, type: Insertion },
  ])
})

test('shiftInlineChanges keeps the original side of removed lines', (): void => {
  // Backspace at the start of line 3 joins it with line 2.
  expect(shiftInlineChanges(changes, { newCount: 1, oldCount: 2, start: 2 })).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: None },
    { leftIndex: 1, rightIndex: 1, type: Deletion },
    { leftIndex: 1, rightIndex: 1, type: Insertion },
    { leftIndex: 2, rightIndex: 2, type: None },
    { leftIndex: 3, rightIndex: -1, type: Deletion },
  ])
})

test('shiftInlineChanges drops inserted lines that were removed', (): void => {
  expect(shiftInlineChanges(changes, { newCount: 0, oldCount: 1, start: 1 })).toStrictEqual([
    { leftIndex: 0, rightIndex: 0, type: None },
    { leftIndex: 1, rightIndex: -1, type: Deletion },
    { leftIndex: 2, rightIndex: 1, type: None },
    { leftIndex: 3, rightIndex: 2, type: None },
  ])
})
