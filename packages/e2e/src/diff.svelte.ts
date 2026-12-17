import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.svelte'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1
const openBrace = '{'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.svelte`,
    `<script>
  export let name = 'world'
</script>

<h1>Hello ${openBrace}name}</h1>
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.svelte`,
    `<script>
  export let name = 'svelte'
</script>

<h1>Hello ${openBrace}name}</h1>
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/left.svelte`, `${tmpDir}/right.svelte`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(beforePane).toContainText(`export let name = 'world'`)
  await expect(afterPane).toContainText(`export let name = 'svelte'`)
  await expect(beforePane).toContainText('<h1>Hello {name}</h1>')
  await expect(afterPane).toContainText('<h1>Hello {name}</h1>')
  const expectedLocator0 = Locator('.DiffToken--changed')
  await expect(expectedLocator0).toHaveCount(2)
}
