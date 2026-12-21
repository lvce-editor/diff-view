import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getInlineDiffChanges } from '../GetInlineDiffChanges/GetInlineDiffChanges.ts'

// Resolves to undefined when the diff worker does not answer within maxComputationTime milliseconds.
// A maxComputationTime of 0 waits without a limit.
export const getInlineDiffChangesWithTimeout = async (
  linesLeft: readonly string[],
  linesRight: readonly string[],
  maxComputationTime: number,
): Promise<readonly InlineDiffChange[] | undefined> => {
  const changesPromise = getInlineDiffChanges(linesLeft, linesRight)
  if (maxComputationTime <= 0) {
    return changesPromise
  }
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<undefined>((resolve) => {
    timeoutHandle = setTimeout(resolve, maxComputationTime, undefined)
  })
  try {
    return await Promise.race([changesPromise, timeoutPromise])
  } finally {
    clearTimeout(timeoutHandle)
  }
}
