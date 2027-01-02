import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.extension-blob-file-system-provider'

export const test: Test = async ({ DiffView, expect, Extension, FileSystem, Locator, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/blob-file-system'))
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await DiffView.open('data://before content', 'blob-fixture:///workspace/file.txt')

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRowsOrError = Locator('.DiffEditorContentRight .DiffEditorRows, .DiffEditorContentRight .DiffEditorErrorMessage')

  await expect(leftRows).toHaveText('before content')
  await expect(rightRowsOrError).toHaveText('remote 😀 content')
}
