import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.unicode-cjk-replacement'

// Line 2 of the edge/unicode.txt comparison fixture: a CJK line with a replaced character run.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedRow = Locator('.DiffEditorContentLeft .EditorRow.Deletion', { hasText: '你好，世界' })
  const insertedRow = Locator('.DiffEditorContentRight .EditorRow.Insertion', { hasText: '你好，美丽的世界' })
  await expect(deletedRow).toHaveCount(1)
  await expect(insertedRow).toHaveCount(1)
  await expect(insertedRow).toHaveText('你好，美丽的世界')
}
