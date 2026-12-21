import type { Test } from '@lvce-editor/test-with-playwright'

const isWindowsWebKit = navigator.platform === 'Win32' && navigator.userAgent.includes('AppleWebKit') && !navigator.userAgent.includes('Chrome')

// Opening the host menu fails in WebKit on Windows: the menu worker measures labels with OffscreenCanvas
// ("Can't find variable: OffscreenCanvas", host runtime outside this repo). This test still runs in Chromium and
// Firefox on Windows and in WebKit on Linux and macOS; the entries are also covered by the GetMoreActionsMenuEntries unit tests.
export const skip = isWindowsWebKit

export const name = 'diff.more-actions-menu-entries'

export const test: Test = async ({ Command, ContextMenu, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const moreActions = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorMoreActions')
    const menu = Locator('.Menu')
    const toggleInlineView = Locator('.MenuItem', { hasText: 'Toggle Inline View' })
    const showWhitespaceDifferences = Locator('.MenuItem', { hasText: 'Show Leading/Trailing Whitespace Differences' })
    const collapseUnchangedRegions = Locator('.MenuItem', { hasText: 'Collapse Unchanged Regions' })
    const swapSides = Locator('.MenuItem', { hasText: 'Swap Sides' })
    const openAccessibleDiffViewer = Locator('.MenuItem', { hasText: 'Open Accessible Diff Viewer' })
    const stageSelectedRanges = Locator('.MenuItem', { hasText: 'Stage Selected Ranges' })
    const revertSelectedRanges = Locator('.MenuItem', { hasText: 'Revert Selected Ranges' })
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const rightPane = Locator('.DiffEditorContentRight')

    await expect(rightPane).toBeVisible()
    await expect(moreActions).toHaveAttribute('title', 'More Actions...')
    await expect(moreActions).toHaveAttribute('aria-haspopup', 'menu')
    await expect(menu).toHaveCount(0)

    // Side by side: the menu lists the secondary diff actions.
    // eslint-disable-next-line e2e/no-direct-click -- clicking the editor title action is the behavior under test; no typed API clicks editor group header actions
    await moreActions.click()
    await expect(menu).toBeVisible()
    await expect(toggleInlineView).toHaveAttribute('aria-checked', 'false')
    await expect(showWhitespaceDifferences).toHaveAttribute('aria-checked', 'false')
    await expect(collapseUnchangedRegions).toHaveAttribute('aria-checked', 'false')
    await expect(swapSides).toBeVisible()
    await expect(openAccessibleDiffViewer).toBeVisible()
    await expect(stageSelectedRanges).toBeVisible()
    await expect(revertSelectedRanges).toBeVisible()

    // Selecting the layout entry switches to the inline view.
    await ContextMenu.selectItem('Toggle Inline View')
    await expect(menu).toHaveCount(0)
    await expect(inlineDiffEditor).toBeVisible()
    await expect(rightPane).toHaveCount(0)

    // Inline: the same menu shows the inline view as checked.
    // eslint-disable-next-line e2e/no-direct-click -- clicking the editor title action is the behavior under test; no typed API clicks editor group header actions
    await moreActions.click()
    await expect(menu).toBeVisible()
    await expect(toggleInlineView).toHaveAttribute('aria-checked', 'true')
    await expect(showWhitespaceDifferences).toHaveAttribute('aria-checked', 'false')
    await expect(swapSides).toBeVisible()
    await expect(stageSelectedRanges).toBeVisible()

    // Close the menu so later tests on the reused page start without one.
    await Command.execute('Menu.hide')
    await expect(menu).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
