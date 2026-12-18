import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.stage-selected-ranges-context-menu'

// The context-menu entry is a static menu command. Opening the host context menu fails on the
// Windows WebKit runner with "Can't find variable: OffscreenCanvas" (host runtime, outside this repo),
// as described in diff.revert-selected-ranges-context-menu. This test therefore runs the command the
// entry dispatches. The entry itself is covered by the GetMenuEntries unit tests.
export const test: Test = async ({ Command, DiffView, Extension, FileSystem }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // The fixture stands in for the Git extension and records git.stageRanges calls.
  await Extension.addWebExtension(import.meta.resolve('../fixtures/mock-source-control'))
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree\nfour')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\nTWO\nthree\nfour\nfive')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // Place the cursor on the replaced line, so only that hunk overlaps it.
  // The command takes (columnIndex, rowIndex); row 1 is the replaced line.
  await DiffView.setCursorPosition(0, 1)

  await Command.execute('DiffView.stageSelectedRanges')

  // The insertion of "five" lies outside the cursor row and is not staged.

  const calls = await Command.executeExtensionCommand('test.takeStageRangesCalls')
  const expected = [[`${tmpDir}/after.txt`, [{ end: 2, start: 1 }]]]
  if (JSON.stringify(calls) !== JSON.stringify(expected)) {
    throw new Error(`expected stage calls ${JSON.stringify(expected)}, got ${JSON.stringify(calls)}`)
  }
}
