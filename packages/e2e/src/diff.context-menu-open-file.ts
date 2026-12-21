import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the host's plain text editor fails to load ("Failed to load font Fira Code: NetworkError"),
// as described in diff.open-file-action-keeps-line, so the opened editor cannot be asserted there.
export const skip = ['webkit']

export const name = 'diff.context-menu-open-file'

export const test: Test = async ({ Command, ContextMenu, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const menu = Locator('.Menu')
  const openFile = Locator('.MenuItem', { hasText: 'Open File' })
  const selectedTab = Locator('.MainTabSelected')
  const editorRow = Locator('.Editor .EditorRow', { hasText: 'after' })
  await expect(menu).toHaveCount(0)

  // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
  await Locator('.DiffEditorContentRight .DiffEditorRows').click({ button: 'right' })
  await expect(openFile).toBeVisible()
  await ContextMenu.selectItem('Open File')

  await expect(selectedTab).toHaveAttribute('title', `${tmpDir}/after.txt`)
  await expect(editorRow).toBeVisible()
}
