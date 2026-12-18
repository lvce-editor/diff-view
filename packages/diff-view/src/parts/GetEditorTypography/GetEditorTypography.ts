import { RendererWorker } from '@lvce-editor/rpc-registry'

export interface EditorTypography {
  readonly fontFamily: string
  readonly fontSize: number
  readonly letterSpacing: number
  readonly lineHeight: number
}

// Fallbacks match the diff view's own defaults, so an unset or invalid setting keeps today's rendering.
export const defaultEditorTypography: EditorTypography = {
  fontFamily: 'monospace',
  fontSize: 12,
  letterSpacing: 0,
  lineHeight: 20,
}

// The font family is interpolated into generated CSS, so reject characters that could end a declaration or rule.
const unsafeFontFamilyCharacters = /[;{}<>\\\r\n]/

const parseFontFamily = (value: unknown): string => {
  if (typeof value !== 'string' || value.trim() === '' || unsafeFontFamilyCharacters.test(value)) {
    return defaultEditorTypography.fontFamily
  }
  return value
}

const parseFiniteNumber = (value: unknown, fallback: number): number => {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

const parsePositiveNumber = (value: unknown, fallback: number): number => {
  const number = parseFiniteNumber(value, fallback)
  return number > 0 ? number : fallback
}

export const getEditorTypography = async (): Promise<EditorTypography> => {
  const [fontFamily, fontSize, letterSpacing, lineHeight] = await Promise.all([
    RendererWorker.getPreference('editor.fontFamily'),
    RendererWorker.getPreference('editor.fontSize'),
    RendererWorker.getPreference('editor.letterSpacing'),
    RendererWorker.getPreference('editor.lineHeight'),
  ])
  return {
    fontFamily: parseFontFamily(fontFamily),
    fontSize: parsePositiveNumber(fontSize, defaultEditorTypography.fontSize),
    letterSpacing: parseFiniteNumber(letterSpacing, defaultEditorTypography.letterSpacing),
    lineHeight: parsePositiveNumber(lineHeight, defaultEditorTypography.lineHeight),
  }
}
