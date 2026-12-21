import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-highlights-both-panes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'const weight = 1\nshared\nold weight')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'const weight = 2\nshared\nnew value')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('weight')

  const leftMatches = Locator('.DiffEditorContentLeft .DiffSearchMatch')
  const rightMatches = Locator('.DiffEditorContentRight .DiffSearchMatch')
  const currentMatch = Locator('.DiffSearchMatchCurrent')

  await expect(leftMatches).toHaveCount(2)
  await expect(rightMatches).toHaveCount(1)
  await expect(rightMatches).toHaveText('weight')
  await expect(currentMatch).toHaveCount(1)
  await expect(currentMatch).toHaveText('weight')
}
