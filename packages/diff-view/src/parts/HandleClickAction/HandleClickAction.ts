import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { closeAccessibleDiffViewer } from '../AccessibleDiffViewer/AccessibleDiffViewer.ts'
import * as ActionName from '../ActionName/ActionName.ts'
import { computeDiffAnyway } from '../ComputeDiffAnyway/ComputeDiffAnyway.ts'
import { handleClickMoreActions } from '../HandleClickMoreActions/HandleClickMoreActions.ts'
import { openFile } from '../OpenFile/OpenFile.ts'
import { revertBlock } from '../RevertBlock/RevertBlock.ts'
import { stageBlock } from '../StageBlock/StageBlock.ts'
import { swapSides } from '../SwapSides/SwapSides.ts'
import { toggleCollapseUnchangedRegions } from '../ToggleCollapseUnchangedRegions/ToggleCollapseUnchangedRegions.ts'
import { toggleDiffMode } from '../ToggleDiffMode/ToggleDiffMode.ts'
import { toggleWhitespace } from '../ToggleWhitespace/ToggleWhitespace.ts'

const revertBlockPrefix = `${ActionName.RevertBlock}:`
const stageBlockPrefix = `${ActionName.StageBlock}:`

export const handleClickAction = (state: DiffViewState, targetName: string, clientX = 0, clientY = 0): DiffViewState | Promise<DiffViewState> => {
  if (targetName === ActionName.CloseAccessibleDiffViewer) {
    return closeAccessibleDiffViewer(state)
  }
  if (targetName === ActionName.ComputeDiffAnyway) {
    return computeDiffAnyway(state)
  }
  if (targetName === ActionName.MoreActions) {
    return handleClickMoreActions(state, clientX, clientY)
  }
  if (targetName === ActionName.OpenFile) {
    return openFile(state)
  }
  if (targetName === ActionName.ToggleCollapseUnchangedRegions) {
    return toggleCollapseUnchangedRegions(state)
  }
  if (targetName === ActionName.ToggleDiffMode) {
    return toggleDiffMode(state)
  }
  if (targetName === ActionName.ToggleWhitespace) {
    return toggleWhitespace(state)
  }
  if (targetName === ActionName.SwapSides) {
    return swapSides(state)
  }
  if (targetName.startsWith(revertBlockPrefix)) {
    return revertBlock(state, Number(targetName.slice(revertBlockPrefix.length)))
  }
  if (targetName.startsWith(stageBlockPrefix)) {
    return stageBlock(state, Number(targetName.slice(stageBlockPrefix.length)))
  }
  return state
}
