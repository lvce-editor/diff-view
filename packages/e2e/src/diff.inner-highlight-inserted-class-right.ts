import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inner-highlight-inserted-class-right'

export const test: Test = async ({ DiffView, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const value = cat`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const value = cut`)
  await Workspace.setUri(tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const insertedTokens = Locator('.DiffEditorContentRight .DiffToken--inserted')
  await expect(insertedTokens).toHaveCount(1)
  const firstInsertedToken = insertedTokens.nth(0)
  await expect(firstInsertedToken).toHaveText('u')
  const removedTokensRight = Locator('.DiffEditorContentRight .DiffToken--removed')
  await expect(removedTokensRight).toHaveCount(0)
}
