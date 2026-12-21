export interface GoToLinePosition {
  // 0-based column, or undefined when only a line number was typed.
  readonly columnIndex: number | undefined
  readonly rowIndex: number
}

// Accepts "250", "250:5" and "250,5" like VS Code's Go to Line, with an optional leading ":" (the quick pick prefix).
const goToLinePattern = /^:?\s*(\d+)\s*(?:[:,]\s*(\d+))?$/

export const parseGoToLinePosition = (value: string): GoToLinePosition | undefined => {
  const match = goToLinePattern.exec(value.trim())
  if (!match) {
    return undefined
  }
  const line = Number(match[1])
  // The column group is empty when only a line number was typed.
  const column = match[2] ? Number(match[2]) : undefined
  if (!Number.isSafeInteger(line) || line < 1) {
    return undefined
  }
  if (column !== undefined && (!Number.isSafeInteger(column) || column < 1)) {
    return undefined
  }
  return {
    columnIndex: column === undefined ? undefined : column - 1,
    rowIndex: line - 1,
  }
}
