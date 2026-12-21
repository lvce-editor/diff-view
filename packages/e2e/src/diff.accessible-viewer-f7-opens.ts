import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 20
const changedLines = [5, 15]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedLines.includes(index + 1) ? `changed ${index + 1}` : `line ${index + 1}`)).join('\n')
}

export const name = 'diff.accessible-viewer-f7-opens'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const viewer = Locator('.DiffAccessibleViewer')
  const headerRow = Locator('.DiffAccessibleViewerHeaderRow')
  const rows = Locator('.DiffAccessibleViewerRow')
  const deletedRow = Locator('.DiffAccessibleViewerRowDeletion')
  const insertedRow = Locator('.DiffAccessibleViewerRowInsertion')
  const firstContextRow = rows.nth(1)

  // side-by-side mode
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await KeyBoard.press('F7')
  await expect(viewer).toBeVisible()
  await expect(headerRow).toHaveText('1/2: @@ -2,7 +2,7 @@')
  await expect(headerRow).toHaveAttribute('aria-label', 'Difference 1 of 2: original line 2, 7 lines changed, modified line 2, 7 lines changed')
  await expect(headerRow).toBeFocused()
  // Header, 3 context lines, the deleted and the inserted line, and 3 context lines.
  await expect(rows).toHaveCount(9)
  // Both line numbers: original and modified.
  await expect(firstContextRow).toHaveAttribute('aria-label', 'line 2 original line 2 modified line 2')
  await expect(deletedRow).toHaveText('5-line 5')
  await expect(deletedRow).toHaveAttribute('aria-label', '- line 5 original line 5')
  await expect(insertedRow).toHaveText('5+changed 5')
  await expect(insertedRow).toHaveAttribute('aria-label', '+ changed 5 modified line 5')

  await KeyBoard.press('Escape')
  await expect(viewer).toHaveCount(0)

  // inline mode
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await KeyBoard.press('F7')
  await expect(viewer).toBeVisible()
  await expect(headerRow).toHaveText('1/2: @@ -2,7 +2,7 @@')
  await expect(headerRow).toBeFocused()
  await expect(deletedRow).toHaveText('5-line 5')
  await expect(insertedRow).toHaveText('5+changed 5')
}
