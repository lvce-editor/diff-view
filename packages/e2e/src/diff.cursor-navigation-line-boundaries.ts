import type { Test } from '@lvce-editor/test-with-playwright'

// Chromium measures Fira Code at 8px per character at the default 13px font size, while Firefox and WebKit measure
// its exact 7.8px advance, so the cursor pixel positions below are Chromium's.
export const skip = ['firefox', 'webkit']

export const name = 'diff.cursor-navigation-line-boundaries'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 13px is 8px wide in every browser,
  // plus the default letter spacing of 0.5px. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 13 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 2, 1)
    await expect(cursor).toHaveCSS('left', '66px')
    await expect(cursor).toHaveCSS('top', '20px')

    await Command.execute('DiffView.moveCursorToStartOfLine')
    await expect(cursor).toHaveCSS('left', '49px')

    await Command.execute('DiffView.moveCursorToEndOfLine')
    await expect(cursor).toHaveCSS('left', '83px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
