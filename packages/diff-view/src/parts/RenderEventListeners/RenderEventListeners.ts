import { EventExpression } from '@lvce-editor/constants'
import type { DomEventListener } from '../DomEventListener/DomEventListener.ts'
import * as DomEventListenersFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

// Not exported by the pinned @lvce-editor/constants, but supported by the renderer.
const DeltaX = 'event.deltaX'
const InputType = 'event.inputType'
const Data = 'event.data'

export const renderEventListeners = (): readonly DomEventListener[] => {
  return [
    {
      name: DomEventListenersFunctions.HandleWheel,
      params: ['handleWheel', EventExpression.DeltaMode, EventExpression.DeltaY, EventExpression.ShiftKey],
      passive: true,
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalWheelLeft,
      params: ['handleHorizontalWheel', 'left', EventExpression.DeltaMode, DeltaX, EventExpression.DeltaY, EventExpression.ShiftKey],
      passive: true,
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalWheelRight,
      params: ['handleHorizontalWheel', 'right', EventExpression.DeltaMode, DeltaX, EventExpression.DeltaY, EventExpression.ShiftKey],
      passive: true,
    },
    {
      name: DomEventListenersFunctions.HandleFocus,
      params: ['handleFocus'],
    },
    {
      name: DomEventListenersFunctions.HandleClickLeftSide,
      params: ['handleClickLeftSide', EventExpression.ClientX, EventExpression.ClientY, EventExpression.EventTargetClassName, EventExpression.Button],
      trackPointerEvents: [DomEventListenersFunctions.HandleSelectionPointerMove, DomEventListenersFunctions.HandleSelectionPointerUp],
    },
    {
      name: DomEventListenersFunctions.HandleClickRightSide,
      params: [
        'handleClickRightSide',
        EventExpression.ClientX,
        EventExpression.ClientY,
        EventExpression.EventTargetClassName,
        EventExpression.AltKey,
        EventExpression.Button,
      ],
      trackPointerEvents: [DomEventListenersFunctions.HandleSelectionPointerMove, DomEventListenersFunctions.HandleSelectionPointerUp],
    },
    {
      name: DomEventListenersFunctions.HandleWordDoubleClickLeft,
      params: ['handleWordDoubleClickLeft'],
    },
    {
      name: DomEventListenersFunctions.HandleWordDoubleClickRight,
      params: ['handleWordDoubleClickRight'],
    },
    {
      name: DomEventListenersFunctions.HandleSelectionPointerMove,
      params: ['handleSelectionPointerMove', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleSelectionPointerUp,
      params: ['handleSelectionPointerUp'],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOverAt,
      params: ['handleMouseOverAt', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOver,
      params: ['handleMouseOver', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOutAt,
      params: ['handleMouseOutAt', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleBeforeInput,
      params: ['handleBeforeInput', 'event.inputType', 'event.data'],
      preventDefault: true,
    },
    {
      name: DomEventListenersFunctions.HandleInput,
      params: ['handleInput', EventExpression.TargetValue, InputType, Data],
    },
    // The original side's hidden text area never changes: its edits are prevented and show a read-only message.
    {
      name: DomEventListenersFunctions.HandleOriginalBeforeInput,
      params: ['handleOriginalBeforeInput', InputType],
      preventDefault: true,
    },
    {
      name: DomEventListenersFunctions.HandleOriginalInput,
      params: ['handleOriginalInput', InputType],
    },
    {
      name: DomEventListenersFunctions.HandleOriginalBlur,
      params: ['handleOriginalBlur'],
    },
    {
      name: DomEventListenersFunctions.HandleSearchInput,
      params: ['handleSearchInput', EventExpression.TargetValue],
    },
    {
      name: DomEventListenersFunctions.HandleGoToLineInput,
      params: ['handleGoToLineInput', EventExpression.TargetValue],
    },
    {
      name: DomEventListenersFunctions.HandleContextMenu,
      params: ['handleContextMenu', EventExpression.Button, EventExpression.ClientX, EventExpression.ClientY],
      preventDefault: true,
    },
    {
      name: DomEventListenersFunctions.HandleClickAction,
      params: ['handleClickAction', EventExpression.TargetName, EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleSashPointerDown,
      params: ['handleSashPointerDown', EventExpression.ClientX, EventExpression.ClientY],
      trackPointerEvents: [DomEventListenersFunctions.HandleSashPointerMove, DomEventListenersFunctions.HandleSashPointerUp],
    },
    {
      name: DomEventListenersFunctions.HandleSashDoubleClick,
      params: ['handleSashDoubleClick'],
    },
    {
      name: DomEventListenersFunctions.HandleSashPointerMove,
      params: ['handleSashPointerMove', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleSashPointerUp,
      params: ['handleSashPointerUp', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarPointerDown,
      params: ['handleScrollBarPointerDown', EventExpression.ClientY],
      trackPointerEvents: [DomEventListenersFunctions.HandleScrollBarPointerMove, DomEventListenersFunctions.HandleScrollBarPointerUp],
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalScrollBarPointerDownLeft,
      params: ['handleHorizontalScrollBarPointerDown', 'left', EventExpression.ClientX],
      trackPointerEvents: [
        DomEventListenersFunctions.HandleHorizontalScrollBarPointerMove,
        DomEventListenersFunctions.HandleHorizontalScrollBarPointerUp,
      ],
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalScrollBarPointerDownRight,
      params: ['handleHorizontalScrollBarPointerDown', 'right', EventExpression.ClientX],
      trackPointerEvents: [
        DomEventListenersFunctions.HandleHorizontalScrollBarPointerMove,
        DomEventListenersFunctions.HandleHorizontalScrollBarPointerUp,
      ],
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalScrollBarPointerMove,
      params: ['handleHorizontalScrollBarPointerMove', EventExpression.ClientX],
    },
    {
      name: DomEventListenersFunctions.HandleHorizontalScrollBarPointerUp,
      params: ['handleHorizontalScrollBarPointerUp', EventExpression.ClientX],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarPointerMove,
      params: ['handleScrollBarPointerMove', EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarPointerUp,
      params: ['handleScrollBarPointerUp', EventExpression.ClientY],
    },
  ]
}
