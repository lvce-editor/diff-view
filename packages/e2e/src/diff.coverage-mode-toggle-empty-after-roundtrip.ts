import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-mode-toggle-empty-after-roundtrip'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'removed')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright has no typed Workspace.setUri
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.toggleDiffMode()

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  await expect(inlineRows).toContainText('- removed')

  await DiffView.toggleDiffMode()
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  await expect(leftRows).toHaveText('removed')
}
