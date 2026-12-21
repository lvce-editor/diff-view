import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.selection-highlights-occurrences'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha beta alpha\ngamma alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha beta alpha\ngamma alpha!')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftHighlights = Locator('.DiffEditorContentLeft .DiffSelectionHighlight')
  const rightHighlights = Locator('.DiffEditorContentRight .DiffSelectionHighlight')

  // Double-clicking the first "alpha" on the modified side highlights its other instances on both sides.
  await Command.execute('DiffView.handleWordDoubleClickRight', 0, 2)
  await expect(leftHighlights).toHaveCount(3)
  await expect(rightHighlights).toHaveCount(2)

  // A selection that is not a single word clears the highlights.
  await Command.execute('DiffView.setSelection', 0, 6)
  await expect(leftHighlights).toHaveCount(0)
  await expect(rightHighlights).toHaveCount(0)

  // Double-clicking a word on the original side highlights its other instances, and the modified side's instances too.
  await Command.execute('DiffView.handleWordDoubleClickLeft', 1, 7)
  await expect(leftHighlights).toHaveCount(2)
  await expect(rightHighlights).toHaveCount(3)

  // Inline mode highlights the occurrences across its rows.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await Command.execute('DiffView.handleWordDoubleClickRight', 0, 2)
  const inlineHighlights = Locator('.InlineDiffEditor .DiffSelectionHighlight')
  await expect(inlineHighlights).toHaveCount(3)
}
