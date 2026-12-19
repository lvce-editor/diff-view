// cspell:ignore wght
import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

const sample = 'MMMMMMMMMM'
const fontWeight = 400
const RE_QUOTES = /^['"]|['"]$/g

// The text measurement worker draws on an OffscreenCanvas, which only knows bundled web fonts after they are loaded there.
// The editor loads Fira Code, the default editor font, from the same file, so both share one loaded font.
const ensureFont = async (fontFamily: string, assetDir: string): Promise<void> => {
  const fontName = fontFamily.replaceAll(RE_QUOTES, '')
  if (fontName !== 'Fira Code') {
    return
  }
  await TextMeasurementWorker.ensureFont(fontName, `url('${assetDir}/fonts/files/fira-code-latin-wght-normal.woff2')`)
}

export const measureCharWidth = async (
  state: Pick<DiffViewState, 'assetDir' | 'fontFamily' | 'fontSize' | 'letterSpacing'>,
): Promise<number | undefined> => {
  const { assetDir, fontFamily, fontSize, letterSpacing } = state
  try {
    await ensureFont(fontFamily, assetDir)
    // isMonoSpaceFont is false, so the worker measures the text instead of multiplying a known character width.
    const result = await TextMeasurementWorker.measureTextWidth(sample, fontWeight, fontSize, fontFamily, letterSpacing, false, 0)
    if (typeof result === 'number' && result > 0) {
      return result / sample.length
    }
  } catch {
    return undefined
  }
  return undefined
}
