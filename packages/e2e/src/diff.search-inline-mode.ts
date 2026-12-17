import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-inline-mode'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `alpha before
shared
alpha removed`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `alpha after
shared
alpha added`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await KeyBoard.press('Control+f')

  const inlineEditor = Locator('.InlineDiffEditor')
  const matchCount = Locator('.DiffSearchMatchCount')
  const inlineMatches = Locator('.InlineDiffEditor .DiffSearchMatch')
  const currentMatch = Locator('.InlineDiffEditor .DiffSearchMatchCurrent')
  const horizontalMatches = Locator('.DiffEditorHorizontal .DiffSearchMatch')

  await Command.execute('DiffView.handleSearchInput', 'alpha')

  await expect(inlineEditor).toBeVisible()
  await expect(matchCount).toHaveText('1 of 4')
  await expect(inlineMatches).toHaveCount(4)
  await expect(currentMatch).toHaveCount(1)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'side-by-side')
  await expect(matchCount).toHaveText('1 of 4')
  await expect(horizontalMatches).toHaveCount(4)
}
