import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditDecorations } from '../ApplyEditDecorations/ApplyEditDecorations.ts'
import { getEditDecorations } from '../GetEditDecorations/GetEditDecorations.ts'
import { notifyModifiedStatus } from '../NotifyModifiedStatus/NotifyModifiedStatus.ts'
import { revealCursorHorizontally } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'

export type TextEdit<Args extends readonly unknown[]> = (state: DiffViewState, ...args: Args) => DiffViewState

/**
Runs a text edit against the latest state, so edits that arrive while an
earlier re-diff is still running build on each other instead of on a stale
snapshot. The diff and highlighting are computed afterwards and only applied
when no newer edit has happened in the meantime.
*/
export const runEditCommand = async <Args extends readonly unknown[]>(
  context: AsyncCommandContext<DiffViewState>,
  edit: TextEdit<Args>,
  ...args: Args
): Promise<void> => {
  const { editVersion } = context.getState()
  let wasModified = false
  const edited = await context.updateState((state) => {
    const { modified } = state
    wasModified = modified
    const nextState = edit(state, ...args)
    // Typing at the end of a long line keeps the cursor visible.
    return nextState === state ? state : revealCursorHorizontally(nextState)
  })
  if (edited.editVersion === editVersion) {
    return
  }
  await notifyModifiedStatus(wasModified, edited)
  const decorations = await getEditDecorations(edited)
  await context.updateState((latest) => applyEditDecorations(latest, edited, decorations))
}
