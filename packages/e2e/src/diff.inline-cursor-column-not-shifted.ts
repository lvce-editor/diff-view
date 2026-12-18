import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-cursor-column-not-shifted'

// Inline mode has no click-to-cursor path yet, so this cannot click at a column and
// observe a cursor. It checks the DOM invariant that such a mapping depends on: the
// row text starts at source column 0, and no marker is rendered inside the row.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `value = 1\nbefore line\nshared`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `value = 1\nafter line\nshared`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow')
  const firstRow = rows.nth(0)
  const secondRow = rows.nth(1)
  const markersInRows = Locator('.InlineDiffEditor .EditorRow .DiffEditorIndicator')

  await expect(firstRow).toHaveText('value = 1')
  await expect(secondRow).toHaveText('before line')
  await expect(markersInRows).toHaveCount(0)
}
