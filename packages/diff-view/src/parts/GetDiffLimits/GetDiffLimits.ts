import { RendererWorker } from '@lvce-editor/rpc-registry'

export interface DiffLimits {
  // Maximum time in milliseconds to wait for the diff; 0 disables the limit.
  readonly maxComputationTime: number
  // Maximum size of each side in MB; 0 disables the limit.
  readonly maxFileSize: number
}

// Same settings and defaults as VS Code's diff editor.
export const defaultDiffLimits: DiffLimits = {
  maxComputationTime: 5000,
  maxFileSize: 50,
}

const parseLimit = (value: unknown, fallback: number): number => {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

export const getDiffLimits = async (): Promise<DiffLimits> => {
  const [maxFileSize, maxComputationTime] = await Promise.all([
    RendererWorker.getPreference('diffEditor.maxFileSize'),
    RendererWorker.getPreference('diffEditor.maxComputationTime'),
  ])
  return {
    maxComputationTime: parseLimit(maxComputationTime, defaultDiffLimits.maxComputationTime),
    maxFileSize: parseLimit(maxFileSize, defaultDiffLimits.maxFileSize),
  }
}
