import type { Test } from '@lvce-editor/test-with-playwright'

const isWindowsWebKit = navigator.platform === 'Win32' && navigator.userAgent.includes('AppleWebKit') && !navigator.userAgent.includes('Chrome')

// Opening the host context menu fails in WebKit on Windows: the menu worker measures labels with OffscreenCanvas
// ("Can't find variable: OffscreenCanvas", host runtime outside this repo). This test still runs in Chromium and
// Firefox on Windows and in WebKit on Linux and macOS; the entries are also covered by the GetMenuEntries unit tests.
export const skip = isWindowsWebKit

export const name = 'diff.context-menu-left-side-read-only'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const menu = Locator('.Menu')
  const copy = Locator('.MenuItem', { hasText: 'Copy' })
  const toggleInlineView = Locator('.MenuItem', { hasText: 'Toggle Inline View' })
  const cut = Locator('.MenuItem', { hasText: 'Cut' })
  const paste = Locator('.MenuItem', { hasText: 'Paste' })
  await expect(menu).toHaveCount(0)

  // The left (original) pane is read-only: its menu has Copy but no Cut or Paste.
  // eslint-disable-next-line e2e/no-direct-click -- the right click on a specific pane is the behavior under test; no typed API opens the diff context menu
  await Locator('.DiffEditorContentLeft .DiffEditorRows').click({ button: 'right' })

  await expect(menu).toBeVisible()
  await expect(copy).toBeVisible()
  await expect(toggleInlineView).toBeVisible()
  await expect(cut).toHaveCount(0)
  await expect(paste).toHaveCount(0)

  // Close the menu so later tests on the reused page start without one.
  await Command.execute('Menu.hide')
  await expect(menu).toHaveCount(0)
}
