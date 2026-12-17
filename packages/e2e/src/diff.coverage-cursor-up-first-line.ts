import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-cursor-up-first-line'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 2, 0)
  await Command.execute('DiffView.moveCursorUp')

  const cursor = Locator('.EditorCursorRight')
  await expect(cursor).toHaveCSS('left', '67px')
  await expect(cursor).toHaveCSS('top', '0px')
}
