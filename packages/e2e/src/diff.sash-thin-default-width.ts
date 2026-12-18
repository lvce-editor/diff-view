import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sash-thin-default-width'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'a')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'b')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const sash = Locator('.DiffEditor .SashVertical').nth(0)

  await expect(sash).toBeVisible()
  await expect(sash).toHaveCSS('width', '1px')

  // Inline mode renders no sash between panes.
  await DiffView.setDiffMode('inline')

  const allSashes = Locator('.Sash')
  await expect(allSashes).toHaveCount(0)
}
