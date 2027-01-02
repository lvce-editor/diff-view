import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.stage-block-calls-provider'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/mock-source-control'))
  const tmpDir = await FileSystem.getTmpDir()
  // The fixture stands in for the Git extension and records git.stageRanges calls.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree\nfour\nfive\nsix')
  // Hunk 0 replaces "two" (row 1), hunk 1 inserts "new a" and "new b" (rows 5 and 6).
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\nTWO\nthree\nfour\nfive\nnew a\nnew b\nsix')
  await Workspace.setUri(tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // One button per hunk: the replaced row is hunk 0, and the two inserted rows are hunk 1.
  const stageButtons = Locator('.DiffEditorHunkMargin .DiffEditorStageBlock')
  await expect(stageButtons).toHaveCount(2)
  await Command.execute('DiffView.handleClickAction', 'stageBlock:1')

  // The provider receives the modified file and the 0-based, end-exclusive range of the second hunk only.

  const calls = await Command.executeExtensionCommand('test.takeStageRangesCalls')
  const expected = [[`${tmpDir}/after.txt`, [{ end: 7, start: 5 }]]]
  if (JSON.stringify(calls) !== JSON.stringify(expected)) {
    throw new Error(`expected stage calls ${JSON.stringify(expected)}, got ${JSON.stringify(calls)}`)
  }
}
