import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { Hunk } from '../Hunk/Hunk.ts'
import type { StageLineRange } from '../StageRanges/StageRanges.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getHunksAtRow } from '../GetHunksAtRow/GetHunksAtRow.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import { isSourceControlUri } from '../ParseSourceControlUri/ParseSourceControlUri.ts'
import * as StageRanges from '../StageRanges/StageRanges.ts'

const getStageRanges = (hunks: readonly Hunk[]): readonly StageLineRange[] => {
  return hunks.map((hunk) => ({ end: hunk.rightEnd, start: hunk.rightStart }))
}

// Staging goes through the source control provider, which reads the file from disk.
// After an edit or revert in the diff view the modified side is no longer the file on
// disk, so its line ranges would address the wrong lines; nothing is staged then. A staged
// file compared with HEAD has its staged version on the modified side, which is already staged.
const applyStage = async (state: DiffViewState, hunks: readonly Hunk[]): Promise<DiffViewState> => {
  const { errorRightMessage, inputSource, renderModeRight, uriRight } = state
  if (
    !uriRight ||
    renderModeRight !== 'text' ||
    errorRightMessage ||
    inputSource === InputSource.User ||
    hunks.length === 0 ||
    isSourceControlUri(uriRight)
  ) {
    return state
  }
  await StageRanges.stageRanges(uriRight, getStageRanges(hunks))
  return state
}

// Stages the hunk at the given position in getHunks(inlineChanges).
export const stageBlock = (state: DiffViewState, hunkIndex: number): Promise<DiffViewState> => {
  const { inlineChanges } = state
  const hunk = getHunks(inlineChanges).at(hunkIndex)
  return applyStage(state, hunk ? [hunk] : [])
}

// Stages every hunk touching the cursor row. diff-view does not model selections yet,
// so the cursor row stands in for the selection, as in revertSelectedRanges.
export const stageSelectedRanges = (state: DiffViewState): Promise<DiffViewState> => {
  const { inlineChanges, rightEditor } = state
  return applyStage(state, getHunksAtRow(getHunks(inlineChanges), rightEditor.cursorRowIndex))
}
