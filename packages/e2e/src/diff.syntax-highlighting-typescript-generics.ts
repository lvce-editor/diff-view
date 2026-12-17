import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-typescript-generics'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.ts`,
    `type LoaderResult<TValue, TMeta extends Record<string, unknown> = Record<string, never>> = {
  readonly value: TValue
  readonly meta: TMeta
}

export async function mapByKey<
  TItem extends { readonly id: string },
  TResult,
>(
  items: readonly TItem[],
  select: <TCurrent extends TItem>(item: TCurrent) => Promise<TResult>,
): Promise<Record<string, LoaderResult<TResult>>> {
  const entries = await Promise.all(
    items.map(async (item) => [item.id, { value: await select(item), meta: {} }] as const),
  )

  return Object.fromEntries(entries) as Record<string, LoaderResult<TResult>>
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.ts`,
    `type LoaderResult<TValue, TMeta extends Record<string, unknown> = { readonly source: 'remote' }> = {
  readonly value: TValue
  readonly meta: TMeta
}

export async function mapByKey<
  TItem extends { readonly key: string },
  TResult,
>(
  items: readonly TItem[],
  select: <TCurrent extends TItem>(item: TCurrent) => Promise<TResult>,
): Promise<Record<string, LoaderResult<TResult, { readonly source: 'remote' }>>> {
  const entries = await Promise.all(
    items.map(async (item) => [item.key, { value: await select(item), meta: { source: 'remote' } }] as const),
  )

  return Object.fromEntries(entries) as Record<string, LoaderResult<TResult, { readonly source: 'remote' }>>
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/left.ts`, `${tmpDir}/right.ts`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(beforePane).toContainText('Record<string, never>')
  await expect(afterPane).toContainText("readonly source: 'remote'")
}
