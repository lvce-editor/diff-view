import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.gutter-indicator-column'

const minusSign = '\u{2212}'

// Matches the VS Code diff editor: a neutral changed-line gutter, dimmer line numbers and an 11px grey indicator in a 16px column.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold line\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew line\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Side-by-side: the changed rows carry the indicator in the left (deletion) and right (insertion) gutters.
  const leftIndicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  const rightIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  const leftIndicator = leftIndicators.nth(0)
  const rightIndicator = rightIndicators.nth(0)
  const leftDeletedNumber = Locator('.DiffEditorContentLeft .DiffEditorLineNumberDeletion')
  const rightInsertedNumber = Locator('.DiffEditorContentRight .DiffEditorLineNumberInsertion')

  await expect(leftIndicators).toHaveCount(1)
  await expect(leftIndicator).toHaveText(minusSign)
  await expect(rightIndicators).toHaveCount(1)
  await expect(rightIndicator).toHaveText('+')

  // The indicator is an 11px grey glyph in a fixed 16px column.
  await expect(leftIndicator).toHaveCSS('font-size', '11px')
  await expect(leftIndicator).toHaveCSS('width', '16px')
  await expect(leftIndicator).toHaveCSS('color', 'rgb(133, 136, 137)')
  await expect(rightIndicator).toHaveCSS('width', '16px')

  // The changed-line number cells are neutral: transparent background and the dimmer line-number color.
  await expect(leftDeletedNumber).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(leftDeletedNumber).toHaveCSS('color', 'rgb(133, 136, 137)')
  await expect(rightInsertedNumber).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(rightInsertedNumber).toHaveCSS('color', 'rgb(133, 136, 137)')

  // The sash is hidden at rest; it becomes visible on hover.
  const sash = Locator('.DiffEditor .SashVertical').nth(0)
  await expect(sash).toHaveCSS('opacity', '0')

  // Inline mode: the indicator column is 16px wide, and the indicators use the same grey 11px glyph.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineColumn = Locator('.InlineDiffEditor .DiffEditorIndicators').nth(0)
  const inlineIndicators = Locator('.InlineDiffEditor .DiffEditorIndicator')
  const inlineDeletionIndicator = inlineIndicators.nth(1)
  const inlineDeletedRow = Locator('.InlineDiffEditor .DiffEditorLineNumberDeletion').nth(0)
  await expect(inlineColumn).toHaveCSS('width', '16px')
  await expect(inlineDeletionIndicator).toHaveText(minusSign)
  await expect(inlineDeletionIndicator).toHaveCSS('font-size', '11px')
  await expect(inlineDeletionIndicator).toHaveCSS('color', 'rgb(133, 136, 137)')
  await expect(inlineDeletedRow).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
}
