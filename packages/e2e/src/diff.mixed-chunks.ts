import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.mixed-chunks'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const legacyHeader = true\nrenderLegacySidebar()`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const heroBanner = true\nrenderFreshSidebar()`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const insertedRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const deletedRows = Locator('.DiffEditorContentLeft ..EditorRow.Deletion')

  await expect(insertedRows).toHaveCount(2)
  await expect(deletedRows).toHaveCount(2)
  await expect(beforePane).toContainText('legacyHeader')
  await expect(afterPane).toContainText('heroBanner')
}
