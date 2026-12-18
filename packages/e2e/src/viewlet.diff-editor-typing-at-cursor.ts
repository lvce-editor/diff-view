import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the text measurement worker cannot load Fira Code ("Failed to load font Fira Code: NetworkError"),
// so the diff view keeps its fallback character width and the cursor pixel positions below do not apply there.
export const skip = ['webkit']

export const name = 'viewlet.diff-editor-typing-at-cursor'
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'hello')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'helloWorld')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 13px is 8px wide in every browser,
  // plus the default letter spacing of 0.5px. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 13 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const input = Locator('.DiffEditorInput')

    await expect(input).toHaveCount(1)
    await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
    await expect(input).toBeFocused()
    const cursor = Locator('.EditorCursorRight')
    await expect(cursor).toHaveCSS('left', '134px')
    await input.type(' abc')

    await expect(input).toHaveValue(' abc')
    await expect(afterRows).toHaveText('helloWorld abc')
    await expect(cursor).toHaveCSS('left', '168px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
