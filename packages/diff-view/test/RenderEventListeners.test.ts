import { expect, test } from '@jest/globals'
import { EventExpression } from '@lvce-editor/constants'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderEventListeners } from '../src/parts/RenderEventListeners/RenderEventListeners.ts'

test('renderEventListeners registers tracked sash pointer listeners', (): void => {
  const result = renderEventListeners()

  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleWheel,
    params: ['handleWheel', EventExpression.DeltaMode, EventExpression.DeltaY, EventExpression.ShiftKey],
    passive: true,
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSashPointerDown,
    params: ['handleSashPointerDown', EventExpression.ClientX, EventExpression.ClientY],
    trackPointerEvents: [DomEventListenerFunctions.HandleSashPointerMove, DomEventListenerFunctions.HandleSashPointerUp],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSashDoubleClick,
    params: ['handleSashDoubleClick'],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSashPointerMove,
    params: ['handleSashPointerMove', EventExpression.ClientX, EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSashPointerUp,
    params: ['handleSashPointerUp', EventExpression.ClientX, EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleScrollBarPointerDown,
    params: ['handleScrollBarPointerDown', EventExpression.ClientY],
    trackPointerEvents: [DomEventListenerFunctions.HandleScrollBarPointerMove, DomEventListenerFunctions.HandleScrollBarPointerUp],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleScrollBarPointerMove,
    params: ['handleScrollBarPointerMove', EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleScrollBarPointerUp,
    params: ['handleScrollBarPointerUp', EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleClickAction,
    params: ['handleClickAction', EventExpression.TargetName, EventExpression.ClientX, EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleClickLeftSide,
    params: ['handleClickLeftSide', EventExpression.ClientX, EventExpression.ClientY, EventExpression.EventTargetClassName, EventExpression.Button],
    trackPointerEvents: [DomEventListenerFunctions.HandleSelectionPointerMove, DomEventListenerFunctions.HandleSelectionPointerUp],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleClickRightSide,
    params: [
      'handleClickRightSide',
      EventExpression.ClientX,
      EventExpression.ClientY,
      EventExpression.EventTargetClassName,
      EventExpression.AltKey,
      EventExpression.Button,
    ],
    trackPointerEvents: [DomEventListenerFunctions.HandleSelectionPointerMove, DomEventListenerFunctions.HandleSelectionPointerUp],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSelectionPointerMove,
    params: ['handleSelectionPointerMove', EventExpression.ClientX, EventExpression.ClientY],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleSelectionPointerUp,
    params: ['handleSelectionPointerUp'],
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleInput,
    params: ['handleInput', EventExpression.TargetValue, 'event.inputType', 'event.data'],
  })
})

test('renderEventListeners registers the search input listener', (): void => {
  expect(renderEventListeners()).toContainEqual({
    name: DomEventListenerFunctions.HandleSearchInput,
    params: ['handleSearchInput', EventExpression.TargetValue],
  })
})

test('renderEventListeners registers per-pane horizontal wheel and scroll bar listeners', (): void => {
  const result = renderEventListeners()

  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleHorizontalWheelLeft,
    params: ['handleHorizontalWheel', 'left', EventExpression.DeltaMode, 'event.deltaX', EventExpression.DeltaY, EventExpression.ShiftKey],
    passive: true,
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleHorizontalWheelRight,
    params: ['handleHorizontalWheel', 'right', EventExpression.DeltaMode, 'event.deltaX', EventExpression.DeltaY, EventExpression.ShiftKey],
    passive: true,
  })
  expect(result).toContainEqual({
    name: DomEventListenerFunctions.HandleHorizontalScrollBarPointerDownRight,
    params: ['handleHorizontalScrollBarPointerDown', 'right', EventExpression.ClientX],
    trackPointerEvents: [
      DomEventListenerFunctions.HandleHorizontalScrollBarPointerMove,
      DomEventListenerFunctions.HandleHorizontalScrollBarPointerUp,
    ],
  })
})
