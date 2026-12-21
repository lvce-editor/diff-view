import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sash-resize-keeps-panes-in-sync'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two\nold final')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nshared two\nnew final')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const verticalSash = Locator('.SashVertical').nth(0)
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const leftFinal = Locator('.DiffEditorContentLeft .EditorRow', { hasText: 'old final' })
  const rightFinal = Locator('.DiffEditorContentRight .EditorRow', { hasText: 'new final' })

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerDown', 170, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerMove', 230, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleSashPointerUp', 230, 0)

  await expect(verticalSash).toBeVisible()
  await expect(leftRows).toContainText('shared two')
  await expect(rightRows).toContainText('shared two')
  // The changed final line stays rendered on both sides after the resize.
  await expect(leftFinal).toHaveCount(1)
  await expect(rightFinal).toHaveCount(1)
}
