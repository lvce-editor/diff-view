import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { loadFileContents } from '../LoadFileContents/LoadFileContents.ts'
import { reloadContent } from '../ReloadContent/ReloadContent.ts'
import { revealFirstChange } from '../RevealFirstChange/RevealFirstChange.ts'

// "Compute Anyway" on a diff stopped by diffEditor.maxFileSize or diffEditor.maxComputationTime:
// reloads both sides and computes the diff without these limits for this view.
export const computeDiffAnyway = async (state: DiffViewState): Promise<DiffViewState> => {
  const { uriLeft, uriRight } = state
  const { contentLeft, contentRight, errorLeftCodeFrame, errorLeftMessage, errorLeftStack, errorRightCodeFrame, errorRightMessage, errorRightStack } =
    await loadFileContents(uriLeft, uriRight)
  const loadedState = await reloadContent(
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state
    { ...state, diffLimitsIgnored: true },
    contentLeft,
    contentRight,
    errorLeftMessage,
    errorLeftCodeFrame,
    errorLeftStack,
    errorRightMessage,
    errorRightCodeFrame,
    errorRightStack,
  )
  return revealFirstChange(loadedState)
}
