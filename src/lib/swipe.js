import { useRef } from 'react';

const SWIPE_PX = 60;

/** Sideways to the next (1) or the one before (-1), as on a phone's calendar. */
export function useSwipe(onSwipe) {
  const touch = useRef(null);
  return {
    // When the finger turns out to be dragging something
    cancelSwipe: () => {
      touch.current = null;
    },
    swipe: {
      onTouchStart: ({ touches }) => {
        touch.current = touches.length === 1 ? touches[0] : null;
      },
      onTouchEnd: ({ changedTouches: [end] }) => {
        if (!touch.current) return;
        const x = end.clientX - touch.current.clientX;
        const y = end.clientY - touch.current.clientY;
        if (Math.abs(x) > SWIPE_PX && Math.abs(x) > 2 * Math.abs(y)) onSwipe(x < 0 ? 1 : -1);
      },
    },
  };
}
