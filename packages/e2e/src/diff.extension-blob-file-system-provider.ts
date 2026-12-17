import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.extension-blob-file-system-provider'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await Extension.addWebExtension(import.meta.resolve('../fixtures/blob-file-system'))
  await DiffView.open('data://before content', 'blob-fixture:///workspace/file.txt')

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRowsOrError = Locator('.DiffEditorContentRight .DiffEditorRows, .DiffEditorContentRight .DiffEditorErrorMessage')

  await expect(leftRows).toHaveText('before content')
  await expect(rightRowsOrError).toHaveText('remote 😀 content')
}
