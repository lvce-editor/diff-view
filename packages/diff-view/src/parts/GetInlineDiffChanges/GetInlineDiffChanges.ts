import { DiffWorker } from '@lvce-editor/rpc-registry'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'

// The diff worker ignores leading and trailing whitespace by default (like VS Code). Diff View still shows whitespace-only
// changes, so ask for the untrimmed comparison explicitly.
export const getInlineDiffChanges = (linesLeft: readonly string[], linesRight: readonly string[]): Promise<readonly InlineDiffChange[]> => {
  return DiffWorker.invoke('Diff.diffInline', linesLeft, linesRight, { ignoreTrimWhitespace: false })
}
