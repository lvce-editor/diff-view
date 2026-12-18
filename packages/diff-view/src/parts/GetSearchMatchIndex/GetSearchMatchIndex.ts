// The stored index can be stale after an edit removed matches.
export const getSearchMatchIndex = (searchMatchIndex: number, matchCount: number): number => {
  if (matchCount === 0) {
    return -1
  }
  return Math.min(Math.max(searchMatchIndex, 0), matchCount - 1)
}
