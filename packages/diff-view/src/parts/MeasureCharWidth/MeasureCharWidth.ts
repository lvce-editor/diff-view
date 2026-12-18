import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

export const measureCharWidth = async (state: Pick<DiffViewState, 'fontFamily' | 'fontSize' | 'letterSpacing'>): Promise<number | undefined> => {
  const sample = 'MMMMMMMMMM'
  const { fontFamily, fontSize, letterSpacing } = state
  try {
    const result = await TextMeasurementWorker.invoke('measureText', {
      fontFamily,
      fontSize,
      letterSpacing,
      text: sample,
    })
    if (typeof result === 'number' && result > 0) {
      return result / sample.length
    }
  } catch {
    return undefined
  }
  return undefined
}
