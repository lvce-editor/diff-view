import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapse-unchanged-shows-hidden-lines-bar'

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
  await Command.execute('DiffView.toggleCollapseUnchangedRegions')

  for (const side of ['Left', 'Right']) {
    const rows = Locator(`.DiffEditorContent${side} .EditorRow`)
    const hiddenBars = Locator(`.DiffEditorContent${side} .DiffEditorHiddenLines`)
    const hiddenBarAbove = hiddenBars.nth(0)
    const hiddenBarBelow = hiddenBars.nth(1)
    const firstRow = rows.nth(0)
    const firstContextRowAbove = rows.nth(1)
    const lastContextRowAbove = rows.nth(3)
    const firstContextRowBelow = rows.nth(5)
    const lastContextRowBelow = rows.nth(7)
    const lastRow = rows.nth(8)

    await expect(hiddenBars).toHaveCount(2)
    await expect(hiddenBarAbove).toHaveText('496 hidden lines')
    await expect(hiddenBarBelow).toHaveText('497 hidden lines')
    // 3 context lines above the change, the changed row, and 3 context lines below it.
    await expect(rows).toHaveCount(9)
    await expect(firstRow).toHaveText('496 hidden lines')
    await expect(firstContextRowAbove).toHaveText('line 497')
    await expect(lastContextRowAbove).toHaveText('line 499')
    await expect(firstContextRowBelow).toHaveText('line 501')
    await expect(lastContextRowBelow).toHaveText('line 503')
    await expect(lastRow).toHaveText('497 hidden lines')
  }

  const deletedRow = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRow = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(deletedRow).toHaveText('line 500')
  await expect(insertedRow).toHaveText('changed line 500')
}
