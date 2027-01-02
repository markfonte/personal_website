import { useEffect, useEffectEvent } from "react";
import { MAX_ZOOM, WHOLE, follow, withinEdges } from "./photoZoom.js";
import { prefersReducedMotion } from "./util/scroll.js";
import { tick } from "./util/vibrate.js";

const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_ZOOM = 2.5;
// A finger that moves less than this is only tapping.
const TAP_PX = 10;
// How far down to drag a photo to close it.
const CLOSE_PX = 80;

// Lets fingers zoom in on the open photo and look around in it, or swipe it down to close it.
// Swiping to another photo is the browser's own scrolling.
export function usePhotoTouch(row, shown, onClose) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const slide = row.current.children[shown];
    const photo = slide.firstElementChild;
    let view = WHOLE;
    // Where the fingers and the photo were when a finger last came or went.
    let grip = null;
    let lastTap = 0;

    const place = (next, smooth = false) => {
      view = next;
      photo.style.transition = smooth && !prefersReducedMotion() ? "transform 0.25s" : "none";
      photo.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
    };
    const placeWithinEdges = (next, smooth) => place(withinEdges(
      next,
      { width: photo.offsetWidth, height: photo.offsetHeight },
      { width: slide.clientWidth, height: slide.clientHeight },
    ), smooth);

    const fingersOf = ({ touches: [first, second = first] }) => {
      const { left, top, width, height } = slide.getBoundingClientRect();
      return {
        x: (first.clientX + second.clientX) / 2 - left - width / 2,
        y: (first.clientY + second.clientY) / 2 - top - height / 2,
        spread: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY) || 1,
      };
    };
    // Keeps the browser from zooming the whole page or scrolling on to the next photo.
    const takeOver = (event) => {
      if (event.cancelable && (event.touches.length > 1 || view.zoom > 1)) {
        event.preventDefault();
      }
    };

    const start = (event) => {
      // A page that was already zoomed in is left to the browser, so that it can be zoomed out again.
      if (window.visualViewport.scale > 1.01) {
        return;
      }
      takeOver(event);
      grip = { ...fingersOf(event), view, time: event.timeStamp, tapping: event.touches.length === 1 };
    };

    const move = (event) => {
      if (!grip) {
        return;
      }
      takeOver(event);
      const fingers = fingersOf(event);
      const [across, down] = [fingers.x - grip.x, fingers.y - grip.y];
      if (grip.tapping && Math.hypot(across, down) > TAP_PX) {
        grip.tapping = false;
        grip.closing = view.zoom === 1 && down > Math.abs(across);
      }
      if (grip.closing) {
        // Letting go now closes it, or doesn't anymore.
        if ((down > CLOSE_PX) !== (view.y > CLOSE_PX)) {
          tick();
        }
        place({ ...WHOLE, y: Math.max(down, 0) });
      } else {
        const next = follow(grip.view, grip, fingers);
        // The photo doesn't get any bigger or smaller than this.
        if (next.zoom !== view.zoom && [WHOLE.zoom, MAX_ZOOM].includes(next.zoom)) {
          tick();
        }
        placeWithinEdges(next);
      }
    };

    const end = (event) => {
      if (!grip) {
        return;
      }
      if (event.touches.length > 0) {
        grip = { ...fingersOf(event), view };
        return;
      }
      const { tapping, closing, time, x, y } = grip;
      grip = null;
      if (closing && view.y > CLOSE_PX) {
        close();
      } else if (tapping && time - lastTap < DOUBLE_TAP_MS) {
        lastTap = 0;
        placeWithinEdges(view.zoom > 1 ? WHOLE : follow(view, { x, y, spread: 1 }, { x, y, spread: DOUBLE_TAP_ZOOM }), true);
      } else {
        lastTap = tapping ? event.timeStamp : 0;
        if (view.zoom < 1.1) {
          place(WHOLE, true);
        }
      }
    };

    const listeners = { touchstart: start, touchmove: move, touchend: end, touchcancel: end };
    for (const [name, listener] of Object.entries(listeners)) {
      slide.addEventListener(name, listener, { passive: false });
    }
    return () => {
      for (const [name, listener] of Object.entries(listeners)) {
        slide.removeEventListener(name, listener);
      }
      place(WHOLE);
    };
  }, [row, shown]);
}
