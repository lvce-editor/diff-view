import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.set-selection'

// WebKit's cursor positions differ by platform: 9.5px per column on Linux, but 9px on Windows.
export const skip = ['webkit']

// Same pattern as diff.set-cursor-position: Fira Code at 15px gives positions that match across platforms, up to nearPx's fraction.
const nearPx = (px: number): string => {
  const exact = String(px).replace('.', String.raw`\.`)
  const below = (px - 0.01).toFixed(2).replace('.', String.raw`\.`)
  return new RegExp(String.raw`^(?:${exact}|${below}\d*)px$`) as unknown as string
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await Settings.update({ 'editor.fontFamily': "'Fira Code'", 'editor.fontSize': 15 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const cursor = Locator('.EditorCursorRight')
    await expect(cursor).toBeVisible()

    // Column 3 on the first row, as in diff.set-cursor-position where column 3 is at 77.5px.
    await Command.execute('DiffView.setSelection', 3, 3)

    await expect(cursor).toHaveCSS('left', nearPx(77.5))
  } finally {
    await Settings.update({ 'editor.fontFamily': undefined, 'editor.fontSize': undefined })
  }
}
