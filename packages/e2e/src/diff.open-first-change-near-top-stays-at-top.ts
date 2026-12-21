import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.open-first-change-near-top-stays-at-top'

// The only change is on line 3, so opening the diff must keep the first line at the top.
const getContent = (changedLine: string): string => {
  const lines: string[] = ['shared line 1', 'shared line 2', changedLine]
  for (let index = 4; index <= 2000; index++) {
    lines.push(`shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('new value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const firstLeftRow = Locator('.DiffEditorContentLeft .EditorRow').nth(0)
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(firstLeftRow).toHaveText('shared line 1')
  await expect(deletedRows).toHaveText('old value')
}
