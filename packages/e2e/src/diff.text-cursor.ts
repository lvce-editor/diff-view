import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.text-cursor'

// Skip reason: Requires the integrated diff editor focus and cursor fixture.
export const skip = navigator.platform === 'Win32'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('ColorTheme.setColorTheme', 'slime')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const beforeRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeLineNumber = Locator('.DiffEditorContentLeft .DiffEditorLineNumber').nth(0)
  const sash = Locator('.SashVertical').nth(0)
  const cursor = Locator('.EditorCursorRight')

  await expect(beforeRows).toHaveCSS('cursor', 'text')
  await expect(afterRows).toHaveCSS('cursor', 'text')
  await expect(beforeLineNumber).toHaveCSS('cursor', 'auto')
  await expect(sash).toHaveCSS('cursor', 'col-resize')
  await expect(cursor).toHaveCSS('background-color', 'rgb(168, 223, 90)')
}
