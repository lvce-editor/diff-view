import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-line-deletion'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLine = 'very long deleted line '.repeat(80)

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, longLine)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, ``)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const deletedRow = Locator('.DiffEditorContentLeft ..EditorRow.Deletion')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(deletedRow).toBeVisible()
  await expect(deletedRow).toHaveText(longLine)
  await expect(afterRows).toHaveText('')
}
