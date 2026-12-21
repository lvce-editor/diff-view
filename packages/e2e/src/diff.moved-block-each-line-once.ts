import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.moved-block-each-line-once'

const movedFunction = [
  'export const formatDate = (date: Date): string => {',
  "  const year = date.getFullYear().toString().padStart(4, '0')",
  "  const month = (date.getMonth() + 1).toString().padStart(2, '0')",
  "  const day = date.getDate().toString().padStart(2, '0')",
  '  return `${year}-${month}-${day}`',
  '}',
  '',
]

const otherFunctions: string[] = []
for (let index = 0; index < 6; index += 1) {
  otherFunctions.push(`export const helper${index} = (value: number): number => {`, `  return value * ${index + 2}`, '}', '')
}
otherFunctions.pop()

// The function moves from the top of the file to the bottom. Side-by-side rows must show each line once, not twice.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, [...movedFunction, ...otherFunctions].join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, [...otherFunctions, ...movedFunction].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The side-by-side view renders only a window of rows, so check the deleted rows at the top and the inserted rows at the bottom.
  // A duplicated alignment adds extra changed rows, so exact counts in each window catch it.
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(deletedRows).toHaveCount(movedFunction.length)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(insertedRows).toHaveCount(movedFunction.length)
}
