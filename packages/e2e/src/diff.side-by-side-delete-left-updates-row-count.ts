import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-delete-left-updates-row-count'

// Deleting the line break inside the last hunk changes the alignment of the rows below it.
// The last row must still be reachable after the edit.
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

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(rightRows).toContainText('new tail 3')

  // Document row 81 is 'new tail 2'; column 0 puts the cursor before its line break, so deleteLeft joins it with 'new tail 1'.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 81)
  await Command.execute('DiffView.deleteLeft')
  await expect(rightRows).toContainText('new tail 1new tail 2')

  // After the alignment changes, the last row must still be reachable at the bottom.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(rightRows).toContainText('new tail 3')
}
