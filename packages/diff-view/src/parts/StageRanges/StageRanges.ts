import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'

// Command contributed by the source control provider (the built-in Git extension).
// It stages the parts of the file's working-tree changes that intersect the ranges.
const stageRangesCommandId = 'git.stageRanges'

// A line range on the modified side: 0-based, end exclusive. An empty range marks the
// position of a pure deletion.
export interface StageLineRange {
  readonly end: number
  readonly start: number
}

export const stageRanges = async (uri: string, ranges: readonly StageLineRange[]): Promise<void> => {
  await ExtensionManagementWorker.invoke('Extensions.executeCommand', stageRangesCommandId, uri, ranges)
}
