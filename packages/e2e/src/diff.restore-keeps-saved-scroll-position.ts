import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.restore-keeps-saved-scroll-position'

// The only change is on line 2000, so an unwanted reveal would scroll there instead of the saved position.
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
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(deletedRows).toHaveCount(1)

  // Restore a session saved at row 10 (deltaY = 10 * itemHeight 20), shaped like the saved state written by SaveState.
  await Command.execute('DiffView.loadContent', { deltaY: 200, inputValue: '', maxLineY: 30, minLineY: 10, root: undefined })

  const firstLeftRow = Locator('.DiffEditorContentLeft .EditorRow').nth(0)
  await expect(firstLeftRow).toHaveText('shared line 11')
  await expect(deletedRows).toHaveCount(0)
}
