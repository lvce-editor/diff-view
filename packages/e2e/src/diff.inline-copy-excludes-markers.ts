import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-copy-excludes-markers'

// The e2e harness has no clipboard fixture. This checks the two things a copy of a
// deleted line depends on: the row text is the bare source line, with no indicator
// cell inside it. Computed user-select is not compared: it is not portable across engines.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `same
before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `same
after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const deletedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')

  await expect(deletedRow).toHaveText('before')
  const markersInDeletedRow = deletedRow.locator('.DiffEditorIndicator')
  await expect(markersInDeletedRow).toHaveCount(0)
}
