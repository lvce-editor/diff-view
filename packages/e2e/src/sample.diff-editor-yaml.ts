import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'sample.diff-editor-yaml'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/config-before.yaml`,
    `service:
  name: api
  replicas: 2
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/config-after.yaml`,
    `service:
  name: api
  replicas: 3
  enabled: true
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/config-before.yaml`, `${tmpDir}/config-after.yaml`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('service:')
  await expect(contentLeft).toContainText('replicas: 2')
  await expect(contentRight).toContainText('service:')
  await expect(contentRight).toContainText('replicas: 3')
  await expect(contentRight).toContainText('enabled: true')
}
