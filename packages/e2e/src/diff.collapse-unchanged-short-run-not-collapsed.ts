import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapse-unchanged-short-run-not-collapsed'

const getContent = (changed: boolean): string => {
  const lines: string[] = []
  for (let lineNumber = 1; lineNumber <= 14; lineNumber++) {
    const isChanged = changed && (lineNumber === 2 || lineNumber === 11)
    lines.push(isChanged ? `changed ${lineNumber}` : `line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // The 8 unchanged lines between the two changes are covered by 3 context lines on each side
  // plus 2 remaining lines, which is below the minimum of 3 hidden lines.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent(false))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent(true))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await Command.execute('DiffView.toggleCollapseUnchangedRegions')

  const activeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorCollapseUnchangedToggleActive')
  const hiddenBars = Locator('.DiffEditorHiddenLines')
  const rightRows = Locator('.DiffEditorContentRight .EditorRow')
  const firstRightRow = rightRows.nth(0)
  const middleRightRow = rightRows.nth(6)
  const lastRightRow = rightRows.nth(13)

  await expect(activeToggle).toHaveCount(1)
  await expect(hiddenBars).toHaveCount(0)
  await expect(rightRows).toHaveCount(14)
  await expect(firstRightRow).toHaveText('line 1')
  await expect(middleRightRow).toHaveText('line 7')
  await expect(lastRightRow).toHaveText('line 14')
}
