import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-lines-not-wrapped-by-default'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLine = 'long line without wrapping '.repeat(60)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'short\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `short\n${longLine}\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Word wrap is off by default: the long inserted line stays on one row and does not wrap.
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText(longLine)
  await expect(insertedRows).toHaveCSS('white-space', 'pre')
}
