import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getDiffEditorWordWrap } from '../src/parts/GetDiffEditorWordWrap/GetDiffEditorWordWrap.ts'

const withPreferences = async (values: Readonly<Record<string, unknown>>): Promise<boolean> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (key: string): Promise<unknown> => values[key],
  })
  return await getDiffEditorWordWrap()
}

test('getDiffEditorWordWrap returns true for diffEditor.wordWrap on', async (): Promise<void> => {
  expect(await withPreferences({ 'diffEditor.wordWrap': 'on', 'editor.wordWrap': 'off' })).toBe(true)
})

test('getDiffEditorWordWrap returns false for diffEditor.wordWrap off even when editor.wordWrap is on', async (): Promise<void> => {
  expect(await withPreferences({ 'diffEditor.wordWrap': 'off', 'editor.wordWrap': 'on' })).toBe(false)
})

test.each([
  ['inherit', 'on', true],
  ['inherit', 'wordWrapColumn', true],
  ['inherit', 'off', false],
  ['inherit', undefined, false],
  [undefined, 'on', true],
  [undefined, 'off', false],
  [undefined, undefined, false],
  ['bogus', 'on', true],
] as const)(
  'getDiffEditorWordWrap resolves diffEditor.wordWrap %p with editor.wordWrap %p to %p',
  async (diffValue, editorValue, expected): Promise<void> => {
    const values: Record<string, unknown> = { 'diffEditor.wordWrap': diffValue, 'editor.wordWrap': editorValue }
    expect(await withPreferences(values)).toBe(expected)
  },
)
