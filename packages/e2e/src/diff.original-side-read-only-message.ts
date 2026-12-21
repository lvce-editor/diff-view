import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.original-side-read-only-message'

// The original (left) side is read-only. Like VS Code, typing there changes nothing and shows
// "Cannot edit in read-only editor". Inline mode has no original side to type into: a click on a
// deleted row places the cursor on the modified side (see diff.inline-deleted-row-read-only).
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-read-only-message.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after-read-only-message.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-read-only-message.txt`, `${tmpDir}/after-read-only-message.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows .EditorRow')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const originalInput = Locator('.DiffEditorContentLeft .DiffEditorOriginalInput')
  const message = Locator('.DiffEditorContentLeft .DiffEditorReadOnlyMessage')
  const firstLeftRow = leftRows.nth(0)
  const secondLeftRow = leftRows.nth(1)
  const firstRightRow = rightRows.nth(0)
  const secondRightRow = rightRows.nth(1)
  await expect(leftRows).toHaveCount(3)
  await expect(secondLeftRow).toHaveText('before')
  await expect(message).toHaveCount(0)

  await Command.execute('DiffView.handleClickLeftSide')
  await expect(originalInput).toBeFocused()

  await originalInput.type('X')

  await expect(message).toBeVisible()
  await expect(message).toHaveText('Cannot edit in read-only editor')
  await expect(firstLeftRow).toHaveText('same')
  await expect(secondLeftRow).toHaveText('before')
  await expect(firstRightRow).toHaveText('same')
  await expect(secondRightRow).toHaveText('after')
  await FileSystem.shouldHaveFile(`${tmpDir}/before-read-only-message.txt`, 'same\nbefore\nshared')

  // Like VS Code, the message closes when the cursor moves.
  await Command.execute('DiffView.handleClickLeftSide')
  await expect(message).toHaveCount(0)
  await expect(originalInput).toBeFocused()
}
