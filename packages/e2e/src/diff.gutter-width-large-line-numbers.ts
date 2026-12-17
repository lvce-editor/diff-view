import type { Test } from '@lvce-editor/test-with-playwright'

type TestContext = Pick<Parameters<Test>[0], 'Command' | 'DiffView' | 'expect' | 'FileSystem' | 'Locator'>

const getContent = (lineCount: number): string => {
  if (lineCount === 1) {
    return 'line 1'
  }

  return `${'x\n'.repeat(lineCount - 1)}x`
}

const expectGutterWidth = async (
  { Command, DiffView, expect, FileSystem, Locator }: TestContext,
  lineCount: number,
  expectedWidth: string,
): Promise<void> => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-${lineCount}.txt`, '')
  await FileSystem.writeFile(`${tmpDir}/after-${lineCount}.txt`, getContent(lineCount))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-${lineCount}.txt`, `${tmpDir}/after-${lineCount}.txt`)

  const gutter = Locator('.DiffEditorContentRight .DiffEditorGutter')
  await expect(gutter).toHaveCSS('width', expectedWidth)
}

export const name = 'diff.gutter-width-large-line-numbers'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  await expectGutterWidth({ Command, DiffView, expect, FileSystem, Locator }, 1, '37px')
  await expectGutterWidth({ Command, DiffView, expect, FileSystem, Locator }, 10_000, '73px')
  await expectGutterWidth({ Command, DiffView, expect, FileSystem, Locator }, 1_000_000, '91px')
}
