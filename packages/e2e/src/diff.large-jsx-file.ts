import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.large-jsx-file'

// export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // arrange
  const fixtureUrl = import.meta.resolve('../fixtures/large-jsx-file')
  const tmpDir = await FileSystem.loadFixture(fixtureUrl)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const diffEditorRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  await expect(diffEditorRows).toBeVisible()
  const diffEditorRows2 = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditorRows2).toBeVisible()
}
