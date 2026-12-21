import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.unicode-combining-marks'

// Line 4 of the edge/unicode.txt comparison fixture: Latin text with an accent, extended by a word.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const locator1 = Locator('.DiffEditorContentLeft .EditorRow').nth(3)
  await expect(locator1).toHaveText('Café crème')
  const locator2 = Locator('.DiffEditorContentRight .EditorRow').nth(3)
  await expect(locator2).toHaveText('Café crème brûlée')
}
