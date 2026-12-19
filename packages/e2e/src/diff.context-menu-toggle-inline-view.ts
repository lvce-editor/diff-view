import type { Test } from '@lvce-editor/test-with-playwright'

const isWindowsWebKit = navigator.platform === 'Win32' && navigator.userAgent.includes('AppleWebKit') && !navigator.userAgent.includes('Chrome')

// Opening the host context menu fails in WebKit on Windows: the menu worker measures labels with OffscreenCanvas
// ("Can't find variable: OffscreenCanvas", host runtime outside this repo). This test still runs in Chromium and
// Firefox on Windows and in WebKit on Linux and macOS; the entries are also covered by the GetMenuEntries unit tests.
export const skip = isWindowsWebKit

export const name = 'diff.context-menu-toggle-inline-view'

export const test: Test = async ({ Command, ContextMenu, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const rightPane = Locator('.DiffEditorContentRight')
    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
    const menu = Locator('.Menu')
    const toggleInlineView = Locator('.MenuItem', { hasText: 'Toggle Inline View' })
    await expect(rightPane).toBeVisible()
    await expect(menu).toHaveCount(0)

    // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
    await rightRows.click({ button: 'right' })
    await expect(toggleInlineView).toBeVisible()
    await ContextMenu.selectItem('Toggle Inline View')
    await expect(menu).toHaveCount(0)
    await expect(inlineDiffEditor).toBeVisible()
    await expect(rightPane).toHaveCount(0)

    // In inline mode the same entry switches back to side by side.
    // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
    await inlineRows.click({ button: 'right' })
    await expect(toggleInlineView).toBeVisible()
    await ContextMenu.selectItem('Toggle Inline View')
    await expect(menu).toHaveCount(0)
    await expect(rightPane).toBeVisible()
    await expect(inlineDiffEditor).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
