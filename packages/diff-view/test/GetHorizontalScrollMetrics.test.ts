import { expect, test } from '@jest/globals'
import { getHorizontalScrollMetrics } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

test('getHorizontalScrollMetrics computes the scroll range of the left pane', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState(), 'left')

  expect(metrics).toMatchObject({
    clientLeft: 37,
    deltaX: 0,
    gutterWidth: 37,
    maxDeltaX: 761,
    overlayWidth: 0,
    thumbLeft: 0,
    viewportWidth: 263,
  })
  expect(metrics.thumbWidth).toBeCloseTo((263 * 263) / 1024)
})

test('getHorizontalScrollMetrics accounts for the sash, the hunk margin and the vertical scroll bar in the right pane', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState({ scrollBarActive: true }), 'right')

  // The 24px hunk margin sits between the sash and the right pane, so the pane starts 24px further right and is 24px narrower.
  expect(metrics).toMatchObject({
    clientLeft: 362,
    maxDeltaX: 831,
    overlayWidth: 46,
    viewportWidth: 193,
  })
})

test('getHorizontalScrollMetrics clamps the stored offset and positions the thumb', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState({ deltaXLeft: 5000 }), 'left')

  expect(metrics.deltaX).toBe(761)
  expect(metrics.thumbLeft).toBeCloseTo(263 - metrics.thumbWidth)
})

test('getHorizontalScrollMetrics returns no range when the content fits', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState({ contentLeft: 'short', deltaXLeft: 20 }), 'left')

  expect(metrics.maxDeltaX).toBe(0)
  expect(metrics.deltaX).toBe(0)
})

test('getHorizontalScrollMetrics returns no range for empty content', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState({ contentRight: '', rightWidth: 30 }), 'right')

  expect(metrics.maxDeltaX).toBe(0)
})

test('getHorizontalScrollMetrics returns no range for image and error panes', (): void => {
  expect(getHorizontalScrollMetrics(createHorizontalScrollState({ renderModeLeft: 'image' }), 'left').maxDeltaX).toBe(0)
  expect(getHorizontalScrollMetrics(createHorizontalScrollState({ errorRightMessage: 'not found' }), 'right').maxDeltaX).toBe(0)
})

test('getHorizontalScrollMetrics uses the full width for both panes in vertical layout', (): void => {
  const state = createHorizontalScrollState({ layout: 'vertical', scrollBarActive: true, width: 400 })

  expect(getHorizontalScrollMetrics(state, 'left')).toMatchObject({ clientLeft: 37, overlayWidth: 46, viewportWidth: 317 })
  expect(getHorizontalScrollMetrics(state, 'right')).toMatchObject({ clientLeft: 37, overlayWidth: 46, viewportWidth: 317 })
})

test('getHorizontalScrollMetrics omits the gutter when line numbers are hidden', (): void => {
  const metrics = getHorizontalScrollMetrics(createHorizontalScrollState({ lineNumbers: false }), 'left')

  expect(metrics).toMatchObject({ clientLeft: 0, gutterWidth: 0, viewportWidth: 300 })
})

test('getHorizontalScrollMetrics uses one pane for inline mode', (): void => {
  const state = createHorizontalScrollState({ contentLeft: 'x'.repeat(200), diffMode: 'inline', width: 500, x: 10 })
  const metrics = getHorizontalScrollMetrics(state, 'right')

  // Gutter: 9 * 2 + 9 + 28 = 55px line numbers plus one 16px indicator column.
  expect(metrics).toMatchObject({
    clientLeft: 81,
    gutterWidth: 71,
    // The longer left line (200 columns) and 8px row padding on both sides.
    maxDeltaX: 2016 - 429,
    viewportWidth: 429,
  })
  expect(getHorizontalScrollMetrics(state, 'left').maxDeltaX).toBe(0)
})
