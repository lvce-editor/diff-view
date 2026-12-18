export interface SavedDeltaX {
  readonly deltaXLeft: number
  readonly deltaXRight: number
}

const toDeltaX = (value: unknown): number => {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

// Restores the horizontal scroll offsets of both panes. They are clamped when rendering.
export const getSavedDeltaX = (savedState: unknown): SavedDeltaX => {
  if (!savedState || typeof savedState !== 'object') {
    return { deltaXLeft: 0, deltaXRight: 0 }
  }
  const { deltaXLeft, deltaXRight } = savedState as { readonly deltaXLeft?: unknown; readonly deltaXRight?: unknown }
  return {
    deltaXLeft: toDeltaX(deltaXLeft),
    deltaXRight: toDeltaX(deltaXRight),
  }
}
