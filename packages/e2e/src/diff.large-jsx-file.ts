import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.large-jsx-file'

// export const skip = 1

export const test: Test = async ({ DiffView, expect, FileSystem, Locator, Workspace }) => {
  // arrange
  const fixtureUrl = import.meta.resolve('../fixtures/large-jsx-file')
  const tmpDir = await FileSystem.loadFixture(fixtureUrl)
  await Workspace.setUri(tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const diffEditorRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  await expect(diffEditorRows).toBeVisible()
  const diffEditorRows2 = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditorRows2).toBeVisible()
}
