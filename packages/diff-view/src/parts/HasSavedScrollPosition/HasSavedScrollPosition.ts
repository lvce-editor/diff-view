// A restored session always carries a scroll position, even when it is the top of the file.
export const hasSavedScrollPosition = (savedState: unknown): boolean => {
  if (!savedState || typeof savedState !== 'object') {
    return false
  }
  const { deltaY, minLineY } = savedState as { readonly deltaY?: unknown; readonly minLineY?: unknown }
  return typeof minLineY === 'number' || typeof deltaY === 'number'
}
