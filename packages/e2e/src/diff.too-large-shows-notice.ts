import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.too-large-shows-notice'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // 0.001 MB is about 1,049 characters, so the modified side is too large and the original side is not.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `alpha\n${'x'.repeat(2000)}\ngamma`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await Settings.update({ 'diffEditor.maxFileSize': 0.001 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const notice = Locator('.DiffComputationNotice')
    const message = Locator('.DiffComputationNoticeMessage')
    const computeAnyway = Locator('.DiffComputationNoticeButton')
    const contentLeft = Locator('.DiffEditorContentLeft')
    const contentRight = Locator('.DiffEditorContentRight')
    await expect(notice).toHaveCount(1)
    await expect(message).toHaveText('Diff not computed: the file size exceeds the limit of 0.001 MB.')
    await expect(computeAnyway).toHaveText('Compute Anyway')
    await expect(contentLeft).toHaveCount(0)
    await expect(contentRight).toHaveCount(0)

    await DiffView.setDiffMode('inline')

    await expect(message).toHaveText('Diff not computed: the file size exceeds the limit of 0.001 MB.')
    const inlineEditor = Locator('.InlineDiffEditor')
    await expect(inlineEditor).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.maxFileSize': undefined })
  }
}
