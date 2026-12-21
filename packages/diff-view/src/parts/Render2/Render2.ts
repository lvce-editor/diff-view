import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff from '../Diff/Diff.ts'
import * as DiffViewStates from '../DiffViewStates/DiffViewStates.ts'
import * as ScrollPositionCache from '../ScrollPositionCache/ScrollPositionCache.ts'

/**
The diff result was computed by an earlier diff2 call. When an async command
(for example the re-diff after an edit) updates the state in between, the
state rendered here has more changes than that result. Render those as well,
because this call marks the state as rendered.
*/
const getRenderDiffResult = (oldState: DiffViewState, newState: DiffViewState, diffResult: readonly number[]): readonly number[] => {
  const missing = Diff.diff(oldState, newState).filter((item) => !diffResult.includes(item))
  if (missing.length === 0) {
    return diffResult
  }
  return [...diffResult, ...missing]
}

export const render2 = (uid: number, diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = DiffViewStates.get(uid)
  DiffViewStates.set(uid, newState, newState)
  ScrollPositionCache.remember(oldState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, getRenderDiffResult(oldState, newState, diffResult))
  if (!RendererProcess.isConnected()) return commands
  return renderDirect(uid, commands)
}

const renderDirect = async (uid: number, commands: readonly RenderCommand[]): Promise<readonly RenderCommand[]> => {
  const rendererWorkerCommands = commands.filter((command) => command[0] === 'Viewlet.setFocusContext')
  const rendererProcessCommands = commands.filter((command) => command[0] !== 'Viewlet.setFocusContext')
  if (rendererProcessCommands.length === 0) {
    return rendererWorkerCommands
  }
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, rendererProcessCommands)
  return [...rendererWorkerCommands, ['Viewlet.commitPending', uid, transactionId]]
}
