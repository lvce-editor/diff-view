import type { Test } from '@lvce-editor/test-with-playwright'

// WebKit's cursor positions differ by platform: 9.5px per column on Linux, but 9px on Windows.
export const skip = ['webkit']

export const name = 'diff.cursor-navigation-vertical'

// Matches `${px}px` or a value up to 0.01px below it. macOS Chromium measures Fira Code at 15px as 8.9999px instead of
// 9px, so its cursor positions are a fraction of a pixel smaller.
const nearPx = (px: number): string => {
  const exact = String(px).replace('.', String.raw`\.`)
  const below = (px - 0.01).toFixed(2).replace('.', String.raw`\.`)
  return new RegExp(String.raw`^(?:${exact}|${below}\d*)px$`) as unknown as string
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nb\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nb\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Cursor positions follow the measured character width. Fira Code at 15px is 9px wide, plus the default letter spacing
  // of 0.5px. At 13px its 7.8px advance is rounded to 8px on Linux Chromium only, so this size keeps the positions
  // the same across platforms, up to the fraction that nearPx allows. Earlier tests reset the font settings.
  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 15 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 5, 0)
    await expect(cursor).toHaveCSS('left', nearPx(96.5))
    await expect(cursor).toHaveCSS('top', '0px')

    await Command.execute('DiffView.moveCursorDown')
    await expect(cursor).toHaveCSS('left', nearPx(58.5))
    await expect(cursor).toHaveCSS('top', '20px')

    await Command.execute('DiffView.moveCursorDown')
    await expect(cursor).toHaveCSS('left', nearPx(58.5))
    await expect(cursor).toHaveCSS('top', '40px')

    await Command.execute('DiffView.moveCursorUp')
    await expect(cursor).toHaveCSS('left', nearPx(58.5))
    await expect(cursor).toHaveCSS('top', '20px')
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
