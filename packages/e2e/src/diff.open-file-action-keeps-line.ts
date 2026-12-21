import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the host's plain text editor fails to load ("Failed to load font Fira Code: NetworkError"),
// also when a file is opened directly with Main.openUri, so the opened editor cannot be asserted there.
export const skip = ['webkit']

export const name = 'diff.open-file-action-keeps-line'

const createLines = (prefix: string): string => {
  return Array.from({ length: 100 }, (_, index) => `${prefix} ${index + 1}`).join('\n')
}

// The context-menu entry dispatches DiffView.openFile. Opening the host context menu fails on the
// Windows WebKit runner ("Can't find variable: OffscreenCanvas", host runtime outside this repo), so
// this test runs the command the entry dispatches; the entry itself is covered by the GetMenuEntries unit tests.
export const test: Test = async ({ Command, DiffView, Editor, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, createLines('before'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, createLines('after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The command takes (columnIndex, rowIndex); row 39 is line 40.
  await DiffView.setCursorPosition(2, 39)
  await Command.execute('DiffView.openFile')

  const selectedTab = Locator('.MainTabSelected')
  await expect(selectedTab).toHaveAttribute('title', `${tmpDir}/after.txt`)
  const line40 = Locator('.Editor .EditorRow', { hasText: 'after 40' })
  await expect(line40).toBeVisible()
  await Editor.shouldHaveSelections(new Uint32Array([39, 2, 39, 2]))
}
