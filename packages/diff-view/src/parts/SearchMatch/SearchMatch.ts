// Inline mode renders each row once, so its matches use the 'inline' side.
export type SearchSide = 'left' | 'right' | 'inline'

export interface TextRange {
  readonly end: number
  readonly start: number
}

export interface SearchMatch extends TextRange {
  // Absolute display row in the current diff mode.
  readonly row: number
  readonly side: SearchSide
}
