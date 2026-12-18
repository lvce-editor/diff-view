import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sash-hover-color'

// The test fixture's hover() dispatches only a synthetic mouseenter, so CSS :hover is not applied here.
// The :hover rule is covered by the RenderCss unit test. This test checks the sash colour comes from the theme variable.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'a')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'b')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const sashes = Locator('.DiffEditor .SashVertical')
  await expect(sashes).toHaveCount(1)

  // Host app theme defines --SashBackground as rgba(204, 204, 204, 0.13).
  const sash = sashes.nth(0)
  await expect(sash).toHaveCSS('background-color', 'rgba(204, 204, 204, 0.13)')
}
