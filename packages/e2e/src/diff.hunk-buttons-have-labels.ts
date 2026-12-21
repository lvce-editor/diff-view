import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.hunk-buttons-have-labels'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The buttons are icon-only, so the label is their only accessible name.
  const revertButton = Locator('.DiffEditorContentRight .DiffEditorRevertBlock')
  const stageButton = Locator('.DiffEditorContentRight .DiffEditorStageBlock')
  await expect(revertButton).toHaveCount(1)
  await expect(revertButton).toHaveAttribute('aria-label', 'Revert Block')
  await expect(stageButton).toHaveCount(1)
  await expect(stageButton).toHaveAttribute('aria-label', 'Stage Block')
}
