import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.video-text-left-video-right'

// Requires the media diff fixture and its renderer for both sides.
export const skip = 1

const mp4DataUriRegex = /^data:video\/mp4;base64,/

export const test: Test = async ({ DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/left.txt`, 'fixture')
  await FileSystem.writeFile(`${tmpDir}/video-text-left-video-right.mp4`, 'fixture')

  await DiffView.open(`${tmpDir}/left.txt`, `${tmpDir}/video-text-left-video-right.mp4`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterVideo = Locator('.DiffPane--after .VideoElement')

  await expect(beforePane).toContainText('const leftValue = 42')
  await expect(afterVideo).toHaveAttribute('title', 'right.mp4')
  await expect(afterVideo).toHaveAttribute('src', mp4DataUriRegex as unknown as string)
}
