import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-match-count'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'gamma\nbeta Alpha')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('alpha')

  const matchCount = Locator('.DiffSearchMatchCount')
  await expect(matchCount).toHaveText('1 of 3')
}
