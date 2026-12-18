import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sash-hover-color'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'a')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'b')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const sashes = Locator('.DiffEditor .SashVertical')
  await expect(sashes).toHaveCount(1)
  const sash = sashes.nth(0)

  // Fallback hover colour from RenderCss, used when the theme does not define --SashHoverBackground.
  await sash.hover()

  await expect(sash).toHaveCSS('background-color', 'rgb(0, 120, 212)')
}
