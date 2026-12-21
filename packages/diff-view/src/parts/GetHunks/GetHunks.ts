import type { Hunk } from '../Hunk/Hunk.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

interface HunkBuilder {
  leftCount: number
  leftStart: number | undefined
  rightCount: number
  rightStart: number | undefined
}

// A hunk is a maximal run of consecutive non-None changes. Its line ranges are derived
// from the changes themselves, falling back to the position just after the previous
// unchanged line when one side has no lines in the hunk (pure insertion or deletion).
const computeHunks = (inlineChanges: readonly InlineDiffChange[]): readonly Hunk[] => {
  const hunks: Hunk[] = []
  let nextLeft = 0
  let nextRight = 0
  let index = 0
  while (index < inlineChanges.length) {
    const change = inlineChanges[index]
    if (change.type === InlineDiffChangeType.None) {
      nextLeft = change.leftIndex + 1
      nextRight = change.rightIndex + 1
      index++
      continue
    }
    const changeStart = index
    const builder: HunkBuilder = { leftCount: 0, leftStart: undefined, rightCount: 0, rightStart: undefined }
    while (index < inlineChanges.length && inlineChanges[index].type !== InlineDiffChangeType.None) {
      const current = inlineChanges[index]
      if (current.type === InlineDiffChangeType.Deletion) {
        builder.leftStart ??= current.leftIndex
        builder.leftCount++
      } else {
        builder.rightStart ??= current.rightIndex
        builder.rightCount++
      }
      index++
    }
    const leftStart = builder.leftStart ?? nextLeft
    const rightStart = builder.rightStart ?? nextRight
    hunks.push({
      changeEnd: index,
      changeStart,
      leftEnd: leftStart + builder.leftCount,
      leftStart,
      rightEnd: rightStart + builder.rightCount,
      rightStart,
    })
    nextLeft = leftStart + builder.leftCount
    nextRight = rightStart + builder.rightCount
  }
  return hunks
}

// Every render needs the hunks, but they only change when the diff changes.
const hunkCache = new WeakMap<readonly InlineDiffChange[], readonly Hunk[]>()

export const getHunks = (inlineChanges: readonly InlineDiffChange[]): readonly Hunk[] => {
  const cached = hunkCache.get(inlineChanges)
  if (cached) {
    return cached
  }
  const hunks = computeHunks(inlineChanges)
  hunkCache.set(inlineChanges, hunks)
  return hunks
}
