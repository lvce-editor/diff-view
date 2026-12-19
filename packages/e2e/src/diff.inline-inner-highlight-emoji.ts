import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-inner-highlight-emoji'

// A replaced emoji is highlighted as a whole on both rows, never as a lone surrogate half (both emoji share the same high surrogate).
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\nlaunch: 😀 now\nlast`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\nlaunch: 😎 now\nlast`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftChanged = Locator('.DiffEditorContentLeft .DiffToken--changed.DiffToken--removed')
  await expect(leftChanged).toHaveCount(1)
  await expect(leftChanged).toHaveText('😀')
  const rightChanged = Locator('.DiffEditorContentRight .DiffToken--changed.DiffToken--inserted')
  await expect(rightChanged).toHaveCount(1)
  await expect(rightChanged).toHaveText('😎')

  await DiffView.setDiffMode('inline')

  const deletionRow = Locator('.InlineDiffEditor .EditorRow.Deletion')
  await expect(deletionRow).toHaveCount(1)
  await expect(deletionRow).toHaveText('launch: 😀 now')
  const insertionRow = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(insertionRow).toHaveCount(1)
  await expect(insertionRow).toHaveText('launch: 😎 now')
  const removedHighlight = Locator('.InlineDiffEditor .EditorRow.Deletion .DiffToken--changed.DiffToken--removed')
  await expect(removedHighlight).toHaveCount(1)
  await expect(removedHighlight).toHaveText('😀')
  const insertedHighlight = Locator('.InlineDiffEditor .EditorRow.Insertion .DiffToken--changed.DiffToken--inserted')
  await expect(insertedHighlight).toHaveCount(1)
  await expect(insertedHighlight).toHaveText('😎')
}
