import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.word-wrap-inline'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const beforeLine = 'inline word wrap before content '.repeat(40)
  const afterLine = 'inline word wrap after content '.repeat(40)

  await FileSystem.writeFile(`${tmpDir}/before.txt`, beforeLine)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, afterLine)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setWordWrap', true)

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  await expect(inlineRows).toContainText(beforeLine)
  await expect(inlineRows).toContainText(afterLine)
}
