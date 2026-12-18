// Rows render with `white-space: pre` and the default tab size.
const TabSize = 8

const cache = new Map<string, number>()
const MaxCacheSize = 4

const computeLongestLineColumnCount = (content: string): number => {
  let longest = 0
  let column = 0
  for (let index = 0; index < content.length; index++) {
    // Only newline, tab and carriage return matter here, so UTF-16 code units are fine.
    const charCode = content.codePointAt(index)
    if (charCode === 10) {
      longest = Math.max(longest, column)
      column = 0
    } else if (charCode === 9) {
      column += TabSize - (column % TabSize)
    } else if (charCode !== 13) {
      column++
    }
  }
  return Math.max(longest, column)
}

/**
Returns the visual column count of the longest line.
The result is cached because the scroll metrics are needed on every render.
*/
export const getLongestLineColumnCount = (content: string): number => {
  const cached = cache.get(content)
  if (cached !== undefined) {
    return cached
  }
  const result = computeLongestLineColumnCount(content)
  if (cache.size >= MaxCacheSize) {
    const oldestKey = cache.keys().next().value as string
    cache.delete(oldestKey)
  }
  cache.set(content, result)
  return result
}
