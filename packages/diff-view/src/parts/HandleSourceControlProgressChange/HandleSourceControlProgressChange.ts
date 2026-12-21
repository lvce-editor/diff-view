import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { handleWorkspaceChange } from '../HandleWorkspaceChange/HandleWorkspaceChange.ts'
import { isSourceControlUri } from '../ParseSourceControlUri/ParseSourceControlUri.ts'

/**
Source control reports progress when it starts and finishes an operation such as staging or
committing a file. That can change the staged (INDEX) or committed (HEAD) version that a
source control diff shows, so such diffs reload.
*/
export const handleSourceControlProgressChange = async (state: DiffViewState): Promise<DiffViewState> => {
  const { uriLeft, uriRight } = state
  if (!isSourceControlUri(uriLeft) && !isSourceControlUri(uriRight)) {
    return state
  }
  return handleWorkspaceChange(state)
}
