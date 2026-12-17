import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-erlang'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/hello-before.erl`,
    `-module(hello).
-export([greet/0]).

greet() ->
    hello.
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/hello-after.erl`,
    `-module(hello).
-export([greet/0]).

greet() ->
    world.
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/hello-before.erl`, `${tmpDir}/hello-after.erl`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('-module(hello).')
  await expect(contentLeft).toContainText('hello.')
  await expect(contentRight).toContainText('-module(hello).')
  await expect(contentRight).toContainText('world.')
}
