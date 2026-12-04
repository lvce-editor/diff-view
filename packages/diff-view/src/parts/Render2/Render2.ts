import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as DiffViewStates from '../DiffViewStates/DiffViewStates.ts'
import * as RendererProcess from '../RendererProcess/RendererProcess.ts'

export const render2 = (uid: number, diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = DiffViewStates.get(uid)
  DiffViewStates.set(uid, newState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, diffResult)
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
