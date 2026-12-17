import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.emoji-status-replacement'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `status: 🚧 in progress`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `status: ✅ in progress`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeDeletion = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const afterInsertion = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  await expect(beforePane).toContainText('status: 🚧 in progress')
  await expect(afterPane).toContainText('status: ✅ in progress')
  const firstBeforeDeletion = beforeDeletion.nth(0)
  await expect(firstBeforeDeletion).toBeVisible()
  const firstAfterInsertion = afterInsertion.nth(0)
  await expect(firstAfterInsertion).toBeVisible()
}
