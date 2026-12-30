export function smoothScrollTo(element, block) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ block, behavior: reduceMotion ? "auto" : "smooth" });
}
