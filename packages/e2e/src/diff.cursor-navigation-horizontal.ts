import type { Test } from '@lvce-editor/test-with-playwright'

// WebKit measures Fira Code at 15px as 8.9999px instead of 9px, so the cursor pixel positions below are a fraction off there.
export const skip = ['webkit']

export const name = 'diff.cursor-navigation-horizontal'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 15px is 9px wide, plus the default letter spacing
  // of 0.5px. At 13px its 7.8px advance is rounded to 8px on Linux Chromium only, so this size keeps the positions
  // the same across platforms. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 15 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 4, 0)
    await expect(cursor).toHaveCSS('left', '87px')
    await expect(cursor).toHaveCSS('top', '0px')

    await Command.execute('DiffView.moveCursorRight')
    await expect(cursor).toHaveCSS('left', '96.5px')

    await Command.execute('DiffView.moveCursorRight')
    await expect(cursor).toHaveCSS('left', '49px')
    await expect(cursor).toHaveCSS('top', '20px')

    await Command.execute('DiffView.moveCursorLeft')
    await expect(cursor).toHaveCSS('left', '96.5px')
    await expect(cursor).toHaveCSS('top', '0px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
