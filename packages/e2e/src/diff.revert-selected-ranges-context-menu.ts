import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-selected-ranges-context-menu'

export const test: Test = async ({ Command, ContextMenu, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree\nfour')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\nTWO\nthree\nfour\nfive')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Place the cursor on the replaced line, so only that hunk overlaps it.
  // The command takes (columnIndex, rowIndex); row 1 is the replaced line.
  await DiffView.setCursorPosition(0, 1)
  await Command.execute('DiffView.handleContextMenu', 2, 10, 20)
  await ContextMenu.selectItem('Revert Selected Ranges')

  // The insertion of "five" lies outside the cursor row and must stay.
  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(5)
  const replacedRow = rows.nth(1)
  const insertedRow = rows.nth(4)
  await expect(replacedRow).toHaveText('two')
  await expect(insertedRow).toHaveText('five')
}
