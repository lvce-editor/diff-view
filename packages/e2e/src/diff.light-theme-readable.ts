import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.light-theme-readable'

// Skip reason: Requires the full editor theme, like diff.css-three-lines-added-light-theme.
export const skip = navigator.platform === 'Win32'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nremoved')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nadded')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('ColorTheme.setColorTheme', 'ayu')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const main = Locator('.Main')
  const removedRow = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRow = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  await expect(main).toHaveCSS('background-color', 'rgb(248, 249, 250)')
  await expect(removedRow).toHaveText('removed')
  await expect(insertedRow).toHaveText('added')
  // Changed rows use the theme foreground instead of the dark-only pastel #ffb3ad / #b7f7c0, which is unreadable on a light background.
  await expect(removedRow).toHaveCSS('color', 'rgb(138, 145, 153)')
  await expect(insertedRow).toHaveCSS('color', 'rgb(138, 145, 153)')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineRemovedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')
  const inlineInsertedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Insertion')
  await expect(inlineRemovedRow).toHaveText('removed')
  await expect(inlineInsertedRow).toHaveText('added')
  await expect(inlineRemovedRow).toHaveCSS('color', 'rgb(138, 145, 153)')
  await expect(inlineInsertedRow).toHaveCSS('color', 'rgb(138, 145, 153)')
}
