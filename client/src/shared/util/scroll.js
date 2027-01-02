export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}

export function isOnScreen(element) {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

const JITTER_PX = 10;

// Counts the moves up in a row. Safari goes past the end of the page, and bouncing back from there doesn't count.
export function followScroll(last, y, end) {
  if (Math.abs(y - last.y) <= JITTER_PX) {
    return last;
  }
  return { y, movesUp: y < last.y && y < end ? last.movesUp + 1 : 0 };
}

// How far to scroll to just show something: not at all if it's in view or covers the whole screen.
export function distanceToShow(top, bottom, screenHeight) {
  return [0, top, bottom - screenHeight].sort((a, b) => a - b)[1];
}

export function smoothScrollTo(element, block) {
  const behavior = scrollBehavior();
  if (block !== "nearest") {
    element.scrollIntoView({ block, behavior });
    return;
  }
  // Safari on iPhones stops too early by itself when the page has just grown.
  const { top, bottom } = element.getBoundingClientRect();
  const { scrollMarginTop, scrollMarginBottom } = window.getComputedStyle(element);
  // What a phone's keyboard leaves of the screen, however far someone has zoomed in.
  const { height, scale } = window.visualViewport;
  window.scrollBy({
    top: distanceToShow(top - parseFloat(scrollMarginTop), bottom + parseFloat(scrollMarginBottom), height * scale),
    behavior,
  });
}
