import type { Test } from '@lvce-editor/test-with-playwright'

// In WebKit the host's plain text editor fails to load ("Failed to load font Fira Code: NetworkError"),
// also when a file is opened directly with Main.openUri, so the opened editor cannot be asserted there.
export const skip = ['webkit']

export const name = 'diff.open-file-action-opens-editor'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const openFileButton = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorOpenFile')
  await expect(openFileButton).toHaveAttribute('title', 'Open File')
  // The toolbar button dispatches this click action.
  await Command.execute('DiffView.handleClickAction', 'openFile')

  // The modified (right) file opens in a normal text editor, not in another diff view.
  const selectedTab = Locator('.MainTabSelected')
  await expect(selectedTab).toHaveAttribute('title', `${tmpDir}/after.txt`)
  const editorRows = Locator('.Editor .EditorRow')
  await expect(editorRows).toHaveCount(3)
  const changedRow = editorRows.nth(1)
  await expect(changedRow).toHaveText('new value')
}
