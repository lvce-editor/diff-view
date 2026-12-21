import type { Test } from '@lvce-editor/test-with-playwright'

const getContent = (prefix: string): string => {
  const lines: string[] = []
  for (let lineNumber = 1; lineNumber <= 50_000; lineNumber++) {
    lines.push(lineNumber % 10 === 0 ? `${prefix} ${lineNumber}` : `line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const name = 'diff.computation-timeout-shows-notice'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // Diffing 50,000 lines with 5,000 changed lines takes much longer than 1 ms.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('before'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await Settings.update({ 'diffEditor.maxComputationTime': 1 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const message = Locator('.DiffComputationNoticeMessage')
    await expect(message).toHaveText('Diff computation stopped after 1 ms.')
    const computeAnyway = Locator('.DiffComputationNoticeButton')
    const contentLeft = Locator('.DiffEditorContentLeft')
    await expect(computeAnyway).toHaveText('Compute Anyway')
    await expect(contentLeft).toHaveCount(0)

    await DiffView.setDiffMode('inline')

    await expect(message).toHaveText('Diff computation stopped after 1 ms.')
    const inlineEditor = Locator('.InlineDiffEditor')
    await expect(inlineEditor).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.maxComputationTime': undefined })
  }
}
