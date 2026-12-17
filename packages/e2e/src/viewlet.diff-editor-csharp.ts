import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-csharp'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.cs`,
    `using System;

public class Program
{
    public static void Main()
    {
        Console.WriteLine("left");
    }
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.cs`,
    `using System;

public class Program
{
    public static void Main()
    {
        Console.WriteLine("right");
    }
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/left.cs`, `${tmpDir}/right.cs`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('Console.WriteLine("left")')
  await expect(contentRight).toContainText('Console.WriteLine("right")')
}
