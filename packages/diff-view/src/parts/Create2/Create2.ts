import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as CreateDefaultState from '../CreateDefaultState/CreateDefaultState.ts'
import * as DiffViewStates from '../DiffViewStates/DiffViewStates.ts'
import { getDefaultPaneWidths } from '../GetPaneWidths/GetPaneWidths.ts'

export const create2 = (
  id: number,
  uri: string,
  x: number,
  y: number,
  width: number,
  height: number,
  workspacePath: string,
  platform: number,
  assetDir: string,
): void => {
  // The editor reloads an open diff view after its files changed on disk by creating it again with the same id,
  // then loading its content. The loaded view stays, so that the reload keeps unsaved edits and the diff mode.
  const existing = DiffViewStates.getOptional(id)?.newState
  if (existing && existing.uri === uri && !existing.initial) {
    return
  }
  const { leftWidth, rightWidth } = getDefaultPaneWidths(width)
  const state: DiffViewState = {
    ...CreateDefaultState.createDefaultState(),
    assetDir,
    height,
    id,
    initial: true,
    leftWidth,
    platform,
    rightWidth,
    uri,
    width,
    workspacePath,
    x,
    y,
  }
  DiffViewStates.set(id, state, state)
}
