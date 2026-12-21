import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-selected-ranges-context-menu'

// The context-menu entry is a static menu command. Opening the host context menu fails on the
// Windows WebKit runner with "Can't find variable: OffscreenCanvas" (host runtime, outside this repo),
// and the repo's other context-menu tests are skipped for the same reason. This test therefore runs the
// command the entry dispatches. The entry itself is covered by the GetMenuEntries unit tests.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree\nfour')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\nTWO\nthree\nfour\nfive')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Place the cursor on the replaced line, so only that hunk overlaps it.
  // The command takes (columnIndex, rowIndex); row 1 is the replaced line.
  await DiffView.setCursorPosition(0, 1)
  await Command.execute('DiffView.revertSelectedRanges')

  // The insertion of "five" lies outside the cursor row and must stay.
  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(5)
  const replacedRow = rows.nth(1)
  const insertedRow = rows.nth(4)
  await expect(replacedRow).toHaveText('two')
  await expect(insertedRow).toHaveText('five')
}
