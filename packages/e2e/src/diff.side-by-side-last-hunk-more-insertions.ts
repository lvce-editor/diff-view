import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-last-hunk-more-insertions'

// An earlier hunk deletes rows on the left, so the aligned row count exceeds both raw line counts.
// The last hunk deletes one line and inserts three, which must stay reachable at the bottom.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = Array.from({ length: 80 }, (_, index) => `shared ${index + 1}`)
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    [...shared.slice(0, 40), 'drop 1', 'drop 2', 'drop 3', ...shared.slice(40), 'old tail'].join('\n'),
  )
  await FileSystem.writeFile(`${tmpDir}/after.txt`, [...shared, 'new tail 1', 'new tail 2', 'new tail 3'].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(rightRows).toContainText('new tail 3')
  await expect(leftRows).toContainText('shared 80')

  // Inline mode renders the same hunks as one column and must also reach the last inserted row.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  const inlineRows = Locator('.DiffEditorContent .DiffEditorRows')
  await expect(inlineRows).toContainText('new tail 3')
}
