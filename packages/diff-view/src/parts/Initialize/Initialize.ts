import { createTextMeasurementWorkerRpc } from '../CreateTextMeasurementWorkerRpc/CreateTextMeasurementWorkerRpc.ts'
import { getKeys, getOptional as getDiffViewState, set as setDiffViewState } from '../DiffViewStates/DiffViewStates.ts'
import { initializeDiffWorker } from '../InitializeDiffWorker/InitializeDiffWorker.ts'
import { initializeErrorWorker } from '../InitializeErrorWorker/InitializeErrorWorker.ts'
import { initializeExtensionManagementWorker } from '../InitializeExtensionManagementWorker/InitializeExtensionManagementWorker.ts'
import { initializeFileSystemWorker } from '../InitializeFileSystemWorker/InitializeFileSystemWorker.ts'
import { initializeSyntaxHighlightingWorker } from '../InitializeSyntaxHighlightingWorker/InitializeSyntaxHighlightingWorker.ts'
import { initializeTextMeasurementWorker } from '../InitializeTextMeasurementWorker/InitializeTextMeasurementWorker.ts'
import { measureCharWidth } from '../MeasureCharWidth/MeasureCharWidth.ts'

export const initialize = async (): Promise<void> => {
  await Promise.all([
    createTextMeasurementWorkerRpc(),
    initializeDiffWorker(),
    initializeExtensionManagementWorker(),
    initializeFileSystemWorker(),
    initializeErrorWorker(),
    initializeSyntaxHighlightingWorker(),
    initializeTextMeasurementWorker(),
  ])

  const ids = getKeys()
  for (const id of ids) {
    const stateTuple = getDiffViewState(id)
    if (!stateTuple) {
      continue
    }
    const charWidth = await measureCharWidth(stateTuple.newState)
    if (charWidth) {
      setDiffViewState(id, stateTuple.oldState, { ...stateTuple.newState, charWidth })
    }
  }
}
