import type { Test } from '@lvce-editor/test-with-playwright'

const isWindowsWebKit = navigator.platform === 'Win32' && navigator.userAgent.includes('AppleWebKit') && !navigator.userAgent.includes('Chrome')

// Opening the host context menu fails in WebKit on Windows: the menu worker measures labels with OffscreenCanvas
// ("Can't find variable: OffscreenCanvas", host runtime outside this repo). This test still runs in Chromium and
// Firefox on Windows and in WebKit on Linux and macOS; the entries are also covered by the GetMenuEntries unit tests.
export const skip = isWindowsWebKit

export const name = 'diff.context-menu-show-whitespace-differences'

export const test: Test = async ({ Command, ContextMenu, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const activeWhitespaceToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorWhitespaceToggleActive')
  const menu = Locator('.Menu')
  const entry = Locator('.MenuItem', { hasText: 'Show Leading/Trailing Whitespace Differences' })
  await expect(activeWhitespaceToggle).toHaveCount(0)
  await expect(menu).toHaveCount(0)

  // The menu entry runs the same toggle as the toolbar button.
  // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
  await rightRows.click({ button: 'right' })
  await expect(entry).toHaveAttribute('aria-checked', 'false')
  await ContextMenu.selectItem('Show Leading/Trailing Whitespace Differences')
  await expect(menu).toHaveCount(0)
  await expect(activeWhitespaceToggle).toHaveCount(1)

  // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
  await rightRows.click({ button: 'right' })
  await expect(entry).toHaveAttribute('aria-checked', 'true')

  // Close the menu so later tests on the reused page start without one.
  await Command.execute('Menu.hide')
  await expect(menu).toHaveCount(0)
}
