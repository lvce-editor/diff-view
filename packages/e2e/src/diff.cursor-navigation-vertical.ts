import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the text measurement worker cannot load Fira Code ("Failed to load font Fira Code: NetworkError"),
// so the diff view keeps its fallback character width and the cursor pixel positions below do not apply there.
export const skip = ['webkit']

export const name = 'diff.cursor-navigation-vertical'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nb\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nb\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 13px is 8px wide in every browser,
  // plus the default letter spacing of 0.5px. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 13 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 5, 0)
    await expect(cursor).toHaveCSS('left', '91.5px')
    await expect(cursor).toHaveCSS('top', '0px')

    await Command.execute('DiffView.moveCursorDown')
    await expect(cursor).toHaveCSS('left', '57.5px')
    await expect(cursor).toHaveCSS('top', '20px')

    await Command.execute('DiffView.moveCursorDown')
    await expect(cursor).toHaveCSS('left', '57.5px')
    await expect(cursor).toHaveCSS('top', '40px')

    await Command.execute('DiffView.moveCursorUp')
    await expect(cursor).toHaveCSS('left', '57.5px')
    await expect(cursor).toHaveCSS('top', '20px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
