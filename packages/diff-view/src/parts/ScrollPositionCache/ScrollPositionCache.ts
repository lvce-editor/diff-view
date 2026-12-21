import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getContentHash } from '../GetContentHash/GetContentHash.ts'

export interface ScrollPosition {
  readonly deltaXLeft: number
  readonly deltaXRight: number
  readonly minLineY: number
}

interface CacheEntry {
  readonly contentHash: string
  readonly position: ScrollPosition
  readonly uid: number
}

// Positions of recently shown diffs, so a diff that is closed and opened again shows the same place.
// The host does not tell the worker when an editor closes, so the position is remembered on every render.
const maxEntries = 100

const entries = new Map<string, CacheEntry>()

const getContentHashForState = (oldState: DiffViewState, newState: DiffViewState, entry: CacheEntry | undefined): string => {
  // Hashing is skipped while the same view only scrolls, because its content is unchanged since the last render.
  if (entry && entry.uid === newState.id && oldState.contentLeft === newState.contentLeft && oldState.contentRight === newState.contentRight) {
    return entry.contentHash
  }
  return getContentHash(newState.contentLeft, newState.contentRight)
}

export const remember = (oldState: DiffViewState, newState: DiffViewState): void => {
  const { deltaXLeft, deltaXRight, id, initial, minLineY, uri } = newState
  if (initial || !uri) {
    return
  }
  const entry = entries.get(uri)
  const contentHash = getContentHashForState(oldState, newState, entry)
  if (
    entry &&
    entry.uid === id &&
    entry.contentHash === contentHash &&
    entry.position.minLineY === minLineY &&
    entry.position.deltaXLeft === deltaXLeft &&
    entry.position.deltaXRight === deltaXRight
  ) {
    return
  }
  entries.delete(uri)
  entries.set(uri, { contentHash, position: { deltaXLeft, deltaXRight, minLineY }, uid: id })
  if (entries.size <= maxEntries) {
    return
  }
  const oldestUri = entries.keys().next().value
  if (oldestUri !== undefined) {
    entries.delete(oldestUri)
  }
}

// Returns the remembered position only when the diff shows the same content as when it was remembered.
export const get = (uri: string, contentLeft: string, contentRight: string): ScrollPosition | undefined => {
  const entry = entries.get(uri)
  if (!entry || entry.contentHash !== getContentHash(contentLeft, contentRight)) {
    return undefined
  }
  return entry.position
}

export const clear = (): void => {
  entries.clear()
}
