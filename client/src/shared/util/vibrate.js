const TICK_MS = 15;
// Any closer together, ticks blur into a buzz.
const TICK_EVERY_MS = 60;

let quietUntil = 0;

// Vibrates an Android phone for a list of milliseconds: on, off, on and so on.
// iPhones can only tick, and only for a tap. That takes a TapVibration.
export function vibrate(pattern) {
  // Until someone taps the page, Chrome refuses and logs an error each time.
  if (navigator.userActivation?.hasBeenActive) {
    navigator.vibrate?.(pattern);
    quietUntil = Date.now() + pattern.reduce((total, ms) => total + ms);
  }
}

// A light click for something that gets picked, turns or slides past. It never cuts a longer vibration short.
export function tick() {
  if (Date.now() >= quietUntil) {
    vibrate([TICK_MS, TICK_EVERY_MS - TICK_MS]);
  }
}

// Clicks like a dial whenever something turns past another notch.
export function tickAtNotches(from, to, notch) {
  if (Math.round(from / notch) !== Math.round(to / notch)) {
    tick();
  }
}
