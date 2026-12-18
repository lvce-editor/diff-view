import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inner-highlight-removed-class-left'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const value = cat`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const value = cut`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const removedTokens = Locator('.DiffEditorContentLeft .DiffToken--removed')
  await expect(removedTokens).toHaveCount(1)
  const firstRemovedToken = removedTokens.nth(0)
  await expect(firstRemovedToken).toHaveText('a')
  const insertedTokensLeft = Locator('.DiffEditorContentLeft .DiffToken--inserted')
  await expect(insertedTokensLeft).toHaveCount(0)
}
