import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the host's plain text editor fails to load ("Failed to load font Fira Code: NetworkError"),
// also when a file is opened directly with Main.openUri, so the opened editor cannot be asserted there.
export const skip = ['webkit']

export const name = 'diff.open-file-action-keeps-line-inline-mode'

const createLines = (prefix: string): string => {
  return Array.from({ length: 100 }, (_, index) => `${prefix} ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, Editor, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, createLines('before'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, createLines('after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  // The cursor is tracked in modified-file coordinates in both modes; row 39 is line 40.
  await DiffView.setCursorPosition(0, 39)
  await Command.execute('DiffView.handleClickAction', 'openFile')

  const selectedTab = Locator('.MainTabSelected')
  await expect(selectedTab).toHaveAttribute('title', `${tmpDir}/after.txt`)
  const line40 = Locator('.Editor .EditorRow', { hasText: 'after 40' })
  await expect(line40).toBeVisible()
  await Editor.shouldHaveSelections(new Uint32Array([39, 0, 39, 0]))
}
