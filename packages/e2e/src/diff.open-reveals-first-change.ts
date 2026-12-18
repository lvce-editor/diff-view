import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.open-reveals-first-change'

// The only change is on line 2000, far below the first screen of rows.
const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 1999; index++) {
    lines.push(`shared line ${index}`)
  }
  lines.push(changedLine)
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('new value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Rows are only rendered inside the viewport, so the deleted row existing proves the first change was scrolled into view.
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(deletedRows).toHaveCount(1)
  await expect(deletedRows).toHaveText('old value')
}
