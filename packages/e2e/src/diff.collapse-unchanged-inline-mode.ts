import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapse-unchanged-inline-mode'

const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let lineNumber = 1; lineNumber <= 1000; lineNumber++) {
    lines.push(lineNumber === 500 ? changedLine : `line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('line 500'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('changed line 500'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')
  await Command.execute('DiffView.toggleCollapseUnchangedRegions')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows > div')
  const hiddenBars = Locator('.InlineDiffEditor .DiffEditorHiddenLines')
  const hiddenBarAbove = hiddenBars.nth(0)
  const hiddenBarBelow = hiddenBars.nth(1)
  const firstContextRow = rows.nth(1)
  const deletedRowByIndex = rows.nth(4)
  const insertedRowByIndex = rows.nth(5)
  const lastContextRow = rows.nth(8)
  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')

  await expect(hiddenBars).toHaveCount(2)
  await expect(hiddenBarAbove).toHaveText('496 hidden lines')
  await expect(hiddenBarBelow).toHaveText('497 hidden lines')
  // 3 context lines, the deleted and inserted rows, and 3 context lines between the bars.
  await expect(rows).toHaveCount(10)
  await expect(firstContextRow).toHaveText('line 497')
  await expect(deletedRowByIndex).toHaveText('line 500')
  await expect(insertedRowByIndex).toHaveText('changed line 500')
  await expect(lastContextRow).toHaveText('line 503')
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(1)
}
