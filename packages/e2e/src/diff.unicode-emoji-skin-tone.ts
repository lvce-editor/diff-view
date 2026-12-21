import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.unicode-emoji-skin-tone'

// Line 3 of the edge/unicode.txt comparison fixture: an emoji with a skin-tone modifier plus added emoji.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const locator1 = Locator('.DiffEditorContentLeft .EditorRow').nth(2)
  await expect(locator1).toHaveText('Emoji: 👍 🎉')
  const locator2 = Locator('.DiffEditorContentRight .EditorRow').nth(2)
  await expect(locator2).toHaveText('Emoji: 👍🏽 🎉 🚀')
}
