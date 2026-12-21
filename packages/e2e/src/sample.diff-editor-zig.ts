import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'sample.diff-editor-zig'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/main-before.zig`,
    `const std = @import("std");

pub fn main() !void {
    std.debug.print("left\n", .{});
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/main-after.zig`,
    `const std = @import("std");

pub fn main() !void {
    std.debug.print("right\n", .{});
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/main-before.zig`, `${tmpDir}/main-after.zig`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('std.debug.print("left\\n", .{});')
  await expect(contentRight).toContainText('std.debug.print("right\\n", .{});')
}
