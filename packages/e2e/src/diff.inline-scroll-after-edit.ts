import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-scroll-after-edit'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const before = Array.from({ length: 120 }, (_, index) => `old line ${index}`).join('\n')
  const after = Array.from({ length: 120 }, (_, index) => `new line ${index}`).join('\n')
  await FileSystem.writeFile(`${tmpDir}/before.txt`, before)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, after)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await Command.execute('DiffView.insertLineBreak')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows')
  await rows.dispatchEvent('wheel', { bubbles: true, deltaMode: 0, deltaY: 9_999_999 } as unknown as string)
  // The whole replacement is one changed block, so all deleted rows come before all inserted rows.
  // The bottom of the scroll range therefore shows the inserted lines, and old line 119 is no longer near it.
  await expect(rows).toContainText('new line 119')
}
