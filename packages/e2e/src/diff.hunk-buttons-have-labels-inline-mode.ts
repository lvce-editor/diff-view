import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.hunk-buttons-have-labels-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two\nshared three')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two\nshared three')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  // A pure insertion has one inline row, which carries both actions.
  const revertButton = Locator('.InlineDiffEditor .DiffEditorRevertBlock')
  const stageButton = Locator('.InlineDiffEditor .DiffEditorStageBlock')
  await expect(revertButton).toHaveCount(1)
  await expect(revertButton).toHaveAttribute('aria-label', 'Revert Block')
  await expect(stageButton).toHaveCount(1)
  await expect(stageButton).toHaveAttribute('aria-label', 'Stage Block')
}
