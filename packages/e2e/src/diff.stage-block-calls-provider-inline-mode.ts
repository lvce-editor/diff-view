import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.stage-block-calls-provider-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // The fixture stands in for the Git extension and records git.stageRanges calls.
  await Extension.addWebExtension(import.meta.resolve('../fixtures/mock-source-control'))
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree\nfour\nfive')
  // Hunk 0 deletes "two" (a pure deletion), hunk 1 replaces "five" (row 3 of the modified file).
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\nthree\nfour\nFIVE')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  // Inline rows: the deleted "two", the deleted "five" and the inserted "FIVE" each carry the action.
  const stageButtons = Locator('.InlineDiffEditor .DiffEditorStageBlock')
  await expect(stageButtons).toHaveCount(3)
  await Command.execute('DiffView.handleClickAction', 'stageBlock:0')

  // A pure deletion has no modified lines, so its range is empty at the row that follows it.

  const calls = await Command.executeExtensionCommand('test.takeStageRangesCalls')
  const expected = [[`${tmpDir}/after.txt`, [{ end: 1, start: 1 }]]]
  if (JSON.stringify(calls) !== JSON.stringify(expected)) {
    throw new Error(`expected stage calls ${JSON.stringify(expected)}, got ${JSON.stringify(calls)}`)
  }
}
