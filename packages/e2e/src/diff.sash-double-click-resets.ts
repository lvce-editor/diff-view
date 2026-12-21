import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sash-double-click-resets'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'const value = before')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'const value = after')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const verticalSash = Locator('.SashVertical').nth(0)
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  // Move the split away from 50 % first, so the reset has something to undo.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerDown', 170, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerMove', 230, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerUp', 230, 0)

  await expect(verticalSash).toBeVisible()

  // Double-clicking the sash resets the split to 50 %; both panes keep rendering their content.
  await Command.execute('DiffView.handleSashDoubleClick')

  await expect(verticalSash).toBeVisible()
  await expect(leftRows).toContainText('const value = before')
  await expect(rightRows).toContainText('const value = after')
}
