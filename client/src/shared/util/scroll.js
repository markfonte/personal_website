export function scrollBehavior() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function smoothScrollTo(element, block) {
  element.scrollIntoView({ block, behavior: scrollBehavior() });
}
