// Returns the saved first visible row. A saved deltaY (pixels) is converted to a row when minLineY is absent.
export const getMinLineY = (savedState: unknown, itemHeight = 1): number => {
  if (!savedState || typeof savedState !== 'object') {
    return 0
  }
  const { deltaY, minLineY } = savedState as { readonly deltaY?: unknown; readonly minLineY?: unknown }
  if (typeof minLineY === 'number') {
    return minLineY
  }
  if (typeof deltaY === 'number') {
    return Math.floor(deltaY / Math.max(itemHeight, 1))
  }
  return 0
}
