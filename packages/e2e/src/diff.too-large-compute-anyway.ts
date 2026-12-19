import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.too-large-compute-anyway'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // 0.001 MB is about 1,049 characters, so the modified side is too large.
  const longLine = 'x'.repeat(2000)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `alpha\n${longLine}\ngamma`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await Settings.update({ 'diffEditor.maxFileSize': 0.001 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const notice = Locator('.DiffComputationNotice')
    const computeAnyway = Locator('.DiffComputationNoticeButton')
    await expect(notice).toHaveCount(1)
    await expect(computeAnyway).toHaveText('Compute Anyway')

    // Same action the Compute Anyway button dispatches.
    await Command.execute('DiffView.handleClickAction', 'computeDiffAnyway')

    await expect(notice).toHaveCount(0)
    const leftDeletions = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
    const rightInsertions = Locator('.DiffEditorContentRight .EditorRow.Insertion')
    await expect(leftDeletions).toHaveCount(1)
    await expect(leftDeletions).toHaveText('beta')
    await expect(rightInsertions).toHaveCount(1)

    // The diff stays computed after switching modes.
    await DiffView.setDiffMode('inline')

    await expect(notice).toHaveCount(0)
    const inlineDeletions = Locator('.InlineDiffEditor .EditorRow.Deletion')
    const inlineInsertions = Locator('.InlineDiffEditor .EditorRow.Insertion')
    await expect(inlineDeletions).toHaveText('beta')
    await expect(inlineInsertions).toHaveCount(1)
  } finally {
    await Settings.update({ 'diffEditor.maxFileSize': undefined })
  }
}
