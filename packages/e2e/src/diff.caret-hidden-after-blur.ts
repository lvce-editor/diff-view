import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.caret-hidden-after-blur'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const cursor = Locator('.EditorCursorRight')
  const input = Locator('.DiffEditorInput')
  const searchInput = Locator('.DiffSearchInput')

  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  await expect(cursor).toHaveCSS('visibility', 'visible')

  // Moving focus to the search input blurs the diff text input, which hides the caret.
  await Command.execute('DiffView.showSearch')
  await expect(searchInput).toBeFocused()
  await expect(cursor).toHaveCSS('visibility', 'hidden')

  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  await expect(cursor).toHaveCSS('visibility', 'visible')
}
