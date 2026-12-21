import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-inner-highlight-one-char'

// A one character change is highlighted on the deleted and the inserted row, in both diff modes.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\nconst value = cat\nlast`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\nconst value = cut\nlast`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftChanged = Locator('.DiffEditorContentLeft .DiffToken--changed.DiffToken--removed')
  await expect(leftChanged).toHaveCount(1)
  await expect(leftChanged).toHaveText('a')
  const rightChanged = Locator('.DiffEditorContentRight .DiffToken--changed.DiffToken--inserted')
  await expect(rightChanged).toHaveCount(1)
  await expect(rightChanged).toHaveText('u')

  await DiffView.setDiffMode('inline')

  const deletionRow = Locator('.InlineDiffEditor .EditorRow.Deletion')
  await expect(deletionRow).toHaveCount(1)
  await expect(deletionRow).toHaveText('const value = cat')
  const insertionRow = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(insertionRow).toHaveCount(1)
  await expect(insertionRow).toHaveText('const value = cut')
  const removedHighlight = Locator('.InlineDiffEditor .EditorRow.Deletion .DiffToken--changed.DiffToken--removed')
  await expect(removedHighlight).toHaveCount(1)
  await expect(removedHighlight).toHaveText('a')
  const insertedHighlight = Locator('.InlineDiffEditor .EditorRow.Insertion .DiffToken--changed.DiffToken--inserted')
  await expect(insertedHighlight).toHaveCount(1)
  await expect(insertedHighlight).toHaveText('u')
}
