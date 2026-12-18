import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-highlights-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'const weight = 1\nshared weight\nold weight')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'const weight = 2\nshared weight\nnew value')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('weight')

  // The unchanged row is shown once in inline mode, so its match is counted once.
  const matches = Locator('.InlineDiffEditor .DiffSearchMatch')
  const deletedMatches = Locator('.InlineDiffEditor .EditorRow.Deletion .DiffSearchMatch')
  const insertedMatches = Locator('.InlineDiffEditor .EditorRow.Insertion .DiffSearchMatch')
  const matchCount = Locator('.DiffSearchMatchCount')

  await expect(matchCount).toHaveText('1 of 4')
  await expect(matches).toHaveCount(4)
  await expect(deletedMatches).toHaveCount(2)
  await expect(insertedMatches).toHaveCount(1)
}
