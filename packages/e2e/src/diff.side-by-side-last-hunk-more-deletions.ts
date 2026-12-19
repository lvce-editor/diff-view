import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-last-hunk-more-deletions'

// An earlier hunk adds rows on the right, so the aligned row count exceeds both raw line counts.
// The last hunk deletes three lines and inserts one, which must stay reachable at the bottom.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = Array.from({ length: 80 }, (_, index) => `shared ${index + 1}`)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, [...shared, 'gone 1', 'gone 2', 'gone 3'].join('\n'))
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    [...shared.slice(0, 40), 'added 1', 'added 2', 'added 3', ...shared.slice(40), 'kept last'].join('\n'),
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(leftRows).toContainText('gone 3')
  await expect(rightRows).toContainText('kept last')

  // Inline mode renders the same hunks as one column and must also reach the last deleted row.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  const inlineRows = Locator('.DiffEditorContent .DiffEditorRows')
  await expect(inlineRows).toContainText('gone 3')
}
