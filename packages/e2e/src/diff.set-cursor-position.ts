import type { Test } from '@lvce-editor/test-with-playwright'

// WebKit measures Fira Code at 15px as 8.9999px instead of 9px, so the cursor pixel positions below are a fraction off there.
export const skip = ['webkit']

export const name = 'diff.set-cursor-position'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 15px is 9px wide, plus the default letter spacing
  // of 0.5px. At 13px its 7.8px advance is rounded to 8px on Linux Chromium only, so this size keeps the positions
  // the same across platforms. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 15 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    await expect(cursor).toBeVisible()

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 3, 2)

    await expect(cursor).toHaveCSS('left', '77.5px')
    await expect(cursor).toHaveCSS('top', '40px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
