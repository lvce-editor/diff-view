import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditDecorations } from '../ApplyEditDecorations/ApplyEditDecorations.ts'
import { getEditDecorations } from '../GetEditDecorations/GetEditDecorations.ts'

/**
Typing pauses at least this long (in milliseconds) before both files are re-diffed and the
modified side is re-tokenized, so fast typing in a large file does not start one re-diff per key.
*/
export const EditDecorationDelay = 100

const timers = new Map<number, ReturnType<typeof setTimeout>>()

/**
Re-diffs and re-tokenizes an edited state (by default the latest one) and applies the results
when no newer edit happened in the meantime. Returns whether the state changed.
*/
export const updateEditDecorations = async (
  context: AsyncCommandContext<DiffViewState>,
  edited: DiffViewState = context.getState(),
): Promise<boolean> => {
  const decorations = await getEditDecorations(edited)
  let applied = false
  await context.updateState((latest) => {
    const next = applyEditDecorations(latest, edited, decorations)
    applied = next !== latest
    return next
  })
  return applied
}

const updateAndRender = async (uid: number, context: AsyncCommandContext<DiffViewState>): Promise<void> => {
  if (await updateEditDecorations(context)) {
    // The edit command has already returned and rendered the edit, so ask for another render.
    await RendererWorker.invoke('Viewlet.requestRender', uid)
  }
}

/**
Schedules the re-diff of an edit off the path of the edit command, so the edit renders first.
A newer edit of the same diff view restarts the delay.
*/
export const scheduleEditDecorations = (context: AsyncCommandContext<DiffViewState>): void => {
  const { id } = context.getState()
  clearTimeout(timers.get(id))
  // A one-shot timer of at most EditDecorationDelay ms. Diff views have no dispose command (closing
  // terminates the worker), and a timer that fires for a closed view changes nothing.
  // eslint-disable-next-line virtual-dom/no-uncleared-timer -- see above
  const timer = setTimeout(() => {
    timers.delete(id)
    // Re-diffs the state at the end of the delay, which includes all edits made during it.
    void updateAndRender(id, context).catch(() => {
      // The diff view may have been disposed, or a worker failed. The next edit tries again.
    })
  }, EditDecorationDelay)
  timers.set(id, timer)
}
