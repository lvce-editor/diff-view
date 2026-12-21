import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-moved-block-at-end'

// Skipped until diff-worker's Diff.diffInline handles moved blocks: its alignment matches are not monotonic for this input,
// so the worker returns negative indices and the right pane has no rows at the bottom. The row-count math in diff-view is
// covered by packages/diff-view/test/GetInlineDiffTotalLineCount.test.ts.
export const skip = 1

const movedFunction = ['function moved() {', '  return 42', '}']

// The function moves from the top of the file to the end. Its new location is rows past both raw line counts.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = Array.from({ length: 40 }, (_, index) => `shared ${index + 1}`)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, [...movedFunction, ...shared].join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, [...shared, ...movedFunction].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(rightRows).toContainText('return 42')
}
