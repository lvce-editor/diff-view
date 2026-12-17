import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.partial-emoji-family-zwj'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `family: 👨‍👩‍👧`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `family: 👨‍👩‍👧‍👦`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeDeletion = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const afterInsertion = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  await expect(beforePane).toContainText('family: 👨‍👩‍👧')
  await expect(afterPane).toContainText('family: 👨‍👩‍👧‍👦')
  const firstBeforeDeletion = beforeDeletion.nth(0)
  await expect(firstBeforeDeletion).toBeVisible()
  const firstAfterInsertion = afterInsertion.nth(0)
  await expect(firstAfterInsertion).toBeVisible()
}
