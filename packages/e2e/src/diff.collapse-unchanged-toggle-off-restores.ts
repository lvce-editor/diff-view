import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapse-unchanged-toggle-off-restores'

const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let lineNumber = 1; lineNumber <= 40; lineNumber++) {
    lines.push(lineNumber === 20 ? changedLine : `line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('line 20'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('changed line 20'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const toggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorCollapseUnchangedToggle')
  const activeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorCollapseUnchangedToggleActive')
  const hiddenBars = Locator('.DiffEditorContentRight .DiffEditorHiddenLines')
  const firstRightRow = Locator('.DiffEditorContentRight .EditorRow').nth(0)
  const firstRightLineNumber = Locator('.DiffEditorContentRight .DiffEditorLineNumber').nth(0)

  await expect(hiddenBars).toHaveCount(0)
  await expect(activeToggle).toHaveCount(0)
  await expect(toggle).toHaveAttribute('title', 'Collapse unchanged regions')

  // Same action the toolbar button dispatches.
  await Command.execute('DiffView.handleClickAction', 'toggleCollapseUnchangedRegions')
  await expect(activeToggle).toHaveCount(1)
  await expect(toggle).toHaveAttribute('title', 'Show unchanged regions')
  await expect(hiddenBars).toHaveCount(2)
  await expect(firstRightRow).toHaveText('16 hidden lines')

  await Command.execute('DiffView.handleClickAction', 'toggleCollapseUnchangedRegions')
  await expect(activeToggle).toHaveCount(0)
  await expect(hiddenBars).toHaveCount(0)
  await expect(firstRightRow).toHaveText('line 1')
  await expect(firstRightLineNumber).toHaveText('1')
}
