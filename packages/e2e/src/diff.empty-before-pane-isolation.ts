import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.empty-before-pane-isolation'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, ``)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `abc`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const deletionRow = beforePane.locator('..EditorRow.Deletion')
  const insertionRow = afterPane.locator('.DiffRow.Insertion')

  await expect(beforeRows).toHaveText('')
  await expect(deletionRow).toHaveCount(0)
  await expect(insertionRow).toHaveCount(1)
}
