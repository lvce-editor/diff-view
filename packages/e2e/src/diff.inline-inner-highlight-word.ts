import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-inner-highlight-word'

// A changed word is highlighted as one range on the deleted and the inserted row, in both diff modes.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\ntitle: hello world\nlast`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\ntitle: hello quick\nlast`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftChanged = Locator('.DiffEditorContentLeft .DiffToken--changed.DiffToken--removed')
  await expect(leftChanged).toHaveCount(1)
  await expect(leftChanged).toHaveText('world')
  const rightChanged = Locator('.DiffEditorContentRight .DiffToken--changed.DiffToken--inserted')
  await expect(rightChanged).toHaveCount(1)
  await expect(rightChanged).toHaveText('quick')

  await DiffView.setDiffMode('inline')

  const deletionRow = Locator('.InlineDiffEditor .EditorRow.Deletion')
  await expect(deletionRow).toHaveCount(1)
  await expect(deletionRow).toHaveText('title: hello world')
  const insertionRow = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(insertionRow).toHaveCount(1)
  await expect(insertionRow).toHaveText('title: hello quick')
  const removedHighlight = Locator('.InlineDiffEditor .EditorRow.Deletion .DiffToken--changed.DiffToken--removed')
  await expect(removedHighlight).toHaveCount(1)
  await expect(removedHighlight).toHaveText('world')
  const insertedHighlight = Locator('.InlineDiffEditor .EditorRow.Insertion .DiffToken--changed.DiffToken--inserted')
  await expect(insertedHighlight).toHaveCount(1)
  await expect(insertedHighlight).toHaveText('quick')
}
