import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'sample.diff-editor-nix'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/flake-before.nix`,
    `{
  description = "left";
  outputs = { };
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/flake-after.nix`,
    `{
  description = "right";
  outputs = { };
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/flake-before.nix`, `${tmpDir}/flake-after.nix`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('description = "left";')
  await expect(contentRight).toContainText('description = "right";')
}
