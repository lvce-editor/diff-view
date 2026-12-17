import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.cursor-navigation-horizontal'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const cursor = Locator('.EditorCursorRight')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 4, 0)
  await expect(cursor).toHaveCSS('left', '85px')
  await expect(cursor).toHaveCSS('top', '0px')

  await Command.execute('DiffView.moveCursorRight')
  await expect(cursor).toHaveCSS('left', '94px')

  await Command.execute('DiffView.moveCursorRight')
  await expect(cursor).toHaveCSS('left', '49px')
  await expect(cursor).toHaveCSS('top', '20px')

  await Command.execute('DiffView.moveCursorLeft')
  await expect(cursor).toHaveCSS('left', '94px')
  await expect(cursor).toHaveCSS('top', '0px')
}
