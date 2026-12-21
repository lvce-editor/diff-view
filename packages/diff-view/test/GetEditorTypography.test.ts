import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { defaultEditorTypography, getEditorTypography } from '../src/parts/GetEditorTypography/GetEditorTypography.ts'

const mockPreferences = (values: Readonly<Record<string, unknown>>): ReturnType<typeof RendererWorker.registerMockRpc> => {
  return RendererWorker.registerMockRpc({
    'Preferences.get': async (key: string): Promise<unknown> => values[key],
  })
}

test('getEditorTypography falls back to the diff view defaults when settings are unset', async (): Promise<void> => {
  using rendererWorkerRpc = mockPreferences({})

  const result = await getEditorTypography()

  expect(result).toStrictEqual(defaultEditorTypography)
  expect(rendererWorkerRpc.invocations).toStrictEqual([
    ['Preferences.get', 'editor.fontFamily'],
    ['Preferences.get', 'editor.fontSize'],
    ['Preferences.get', 'editor.letterSpacing'],
    ['Preferences.get', 'editor.lineHeight'],
  ])
})

test('getEditorTypography reads font family, font size, letter spacing and line height', async (): Promise<void> => {
  using _rendererWorkerRpc = mockPreferences({
    'editor.fontFamily': 'Fira Code',
    'editor.fontSize': 18,
    'editor.letterSpacing': 0.5,
    'editor.lineHeight': 26,
  })

  const result = await getEditorTypography()

  expect(result).toStrictEqual({
    fontFamily: 'Fira Code',
    fontSize: 18,
    letterSpacing: 0.5,
    lineHeight: 26,
  })
})

test('getEditorTypography accepts negative letter spacing', async (): Promise<void> => {
  using _rendererWorkerRpc = mockPreferences({ 'editor.letterSpacing': -0.5 })

  const result = await getEditorTypography()

  expect(result.letterSpacing).toBe(-0.5)
})

test('getEditorTypography ignores non-positive, non-numeric and non-finite sizes', async (): Promise<void> => {
  using _rendererWorkerRpc = mockPreferences({
    'editor.fontSize': 0,
    'editor.letterSpacing': NaN,
    'editor.lineHeight': '24',
  })

  const result = await getEditorTypography()

  expect(result).toStrictEqual(defaultEditorTypography)
})

test('getEditorTypography ignores a line height of zero or less', async (): Promise<void> => {
  using _rendererWorkerRpc = mockPreferences({ 'editor.lineHeight': -4 })

  const result = await getEditorTypography()

  expect(result.lineHeight).toBe(defaultEditorTypography.lineHeight)
})

test.each([[''], [' '.repeat(3)], ['serif; } body { display: none'], ['serif}'], ['"Fira Code"\nbody']])(
  'getEditorTypography rejects font family %j that could break generated css',
  async (fontFamily): Promise<void> => {
    using _rendererWorkerRpc = mockPreferences({ 'editor.fontFamily': fontFamily })

    const result = await getEditorTypography()

    expect(result.fontFamily).toBe(defaultEditorTypography.fontFamily)
  },
)
