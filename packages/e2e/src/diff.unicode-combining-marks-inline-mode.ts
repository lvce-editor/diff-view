import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.unicode-combining-marks-inline-mode'

// Inline-mode variant of the edge/unicode.txt fixture test of the same name without the suffix.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  const inlineEditor = Locator('.InlineDiffEditor')
  await expect(inlineEditor).toBeVisible()
  const locator1 = Locator('.InlineDiffEditor .EditorRow.Deletion', { hasText: 'Café crème' })
  await expect(locator1).toHaveCount(1)
  const locator2 = Locator('.InlineDiffEditor .EditorRow.Insertion', { hasText: 'Café crème brûlée' })
  await expect(locator2).toHaveText('Café crème brûlée')
}
