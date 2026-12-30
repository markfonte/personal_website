export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}

export function smoothScrollTo(element, block) {
  element.scrollIntoView({ block, behavior: scrollBehavior() });
}
