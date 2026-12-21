import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.hunk-actions-in-middle-margin'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The margin is the column between the panes. The hunk's pair sits on its first row, which is visible row 1.
  const margin = Locator('.DiffEditorHunkMargin')
  await expect(margin).toHaveCount(1)
  await expect(margin).toHaveCSS('width', '24px')
  const revertButton = Locator('.DiffEditorHunkMargin .DiffEditorRevertBlock')
  const stageButton = Locator('.DiffEditorHunkMargin .DiffEditorStageBlock')
  await expect(revertButton).toHaveCount(1)
  await expect(revertButton).toHaveAttribute('aria-label', 'Revert Block')
  await expect(stageButton).toHaveCount(1)
  await expect(stageButton).toHaveAttribute('aria-label', 'Stage Block')
  const firstRowButtons = Locator('.DiffEditorHunkMargin .DiffEditorHunkRow-1')
  await expect(firstRowButtons).toHaveCount(2)

  // The buttons are no longer drawn in the right pane's rows.
  const rightRevertButton = Locator('.DiffEditorContentRight .DiffEditorRevertBlock')
  const rightStageButton = Locator('.DiffEditorContentRight .DiffEditorStageBlock')
  await expect(rightRevertButton).toHaveCount(0)
  await expect(rightStageButton).toHaveCount(0)

  // Revert still works from the margin.
  await Command.execute('DiffView.handleClickAction', 'revertBlock:0')
  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(3)
  const changedRow = rows.nth(1)
  await expect(changedRow).toHaveText('old value')
  await expect(revertButton).toHaveCount(0)
}
