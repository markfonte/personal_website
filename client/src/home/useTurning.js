import { useEffect, useRef } from "react";

const MIN_PX = 5;
// Resting a finger this long means taking hold, like in iPhone apps.
const HOLD_MS = 150;
const STILL_MOVING_MS = 80;
const EDGE_PX = 16;

// Whether a finger wants to scroll the page, although it started on something that turns.
export function isPageScroll(x, y, ms) {
  return Math.abs(y) > Math.abs(x) && ms < HOLD_MS;
}

// Swiping from the edge of an iPhone's screen goes back.
export function isSwipeBack({ pointerType, clientX }) {
  return pointerType === "touch" && clientX <= EDGE_PX;
}

export const turnable = {
  cursor: "grab",
  "&:active": { cursor: "grabbing" },
  userSelect: "none",
  WebkitTouchCallout: "none",
  touchAction: "pan-y pinch-zoom",
};

// Turns something 3D by dragging it. The page stays still meanwhile, but a quick swipe up or down scrolls it as usual.
export function useTurning(stage, { onGrab, onTurn, onLetGo, onTap }) {
  const drag = useRef({});

  useEffect(() => {
    const element = stage.current;
    // Otherwise an iPhone scrolls the page as soon as the finger drifts up or down. Two fingers can still zoom.
    const keepPageStill = (event) => {
      if (drag.current.turning && event.touches.length === 1 && event.cancelable) {
        event.preventDefault();
      }
    };
    element.addEventListener("touchmove", keepPageStill, { passive: false });
    return () => element.removeEventListener("touchmove", keepPageStill);
  }, [stage]);

  // The speed is in pixels per millisecond.
  const letGo = (speed) => {
    drag.current.held = false;
    onLetGo(speed);
  };

  return {
    onPointerDown: (event) => {
      if (event.isPrimary && event.button === 0) {
        const held = !isSwipeBack(event);
        drag.current = { held, x: event.clientX, y: event.clientY, time: event.timeStamp };
        if (held) {
          onGrab(event);
        }
      }
    },
    onPointerMove: (event) => {
      const from = drag.current;
      // A second finger doesn't count.
      if (!from.held || !event.isPrimary) {
        return;
      }
      const x = event.clientX - from.x;
      const y = event.clientY - from.y;
      const ms = event.timeStamp - from.time;
      if (!from.turning) {
        if (Math.hypot(x, y) < MIN_PX) {
          return;
        }
        // The mouse can also have let go outside.
        if (!event.buttons || (event.pointerType !== "mouse" && isPageScroll(x, y, ms))) {
          letGo(0);
          return;
        }
        from.turning = true;
        stage.current.setPointerCapture(event.pointerId);
      }
      onTurn(x, y);
      Object.assign(from, { x: event.clientX, y: event.clientY, time: event.timeStamp, speed: x / Math.max(ms, 8) });
    },
    onPointerUp: (event) => {
      const { held, turning, time, speed } = drag.current;
      if (!held || !event.isPrimary) {
        return;
      }
      letGo(turning && event.timeStamp - time < STILL_MOVING_MS ? speed : 0);
      if (!turning) {
        onTap?.();
      }
    },
    onPointerCancel: (event) => {
      if (drag.current.held && event.isPrimary) {
        letGo(0);
      }
    },
    // Letting go after a drag isn't a tap on whatever is under the pointer. Clicks from a keyboard have no detail.
    onClickCapture: (event) => {
      if (drag.current.turning && event.detail) {
        event.stopPropagation();
      }
    },
  };
}
