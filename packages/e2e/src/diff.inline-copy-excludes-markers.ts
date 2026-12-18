import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-copy-excludes-markers'

// The e2e harness has no clipboard fixture. This checks the two things a copy of a
// deleted line depends on: the row text is the bare source line, and the indicator
// column is excluded from text selection.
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
  const indicatorColumn = Locator('.InlineDiffEditor .DiffEditorIndicators')

  await expect(deletedRow).toHaveText('before')
  await expect(indicatorColumn).toHaveCSS('user-select', 'none')
}
