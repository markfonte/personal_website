import confetti from "canvas-confetti";

// An explosion with smoke and flying money, from the middle of a spot on the screen.
export function poof({ left, top, width, height }) {
  const burst = {
    origin: {
      x: (left + width / 2) / window.innerWidth,
      y: (top + height / 2) / window.innerHeight,
    },
    spread: 360,
    flat: true,
    disableForReducedMotion: true,
  };
  confetti({
    ...burst,
    particleCount: 50,
    shapes: ["circle"],
    colors: ["#FFFFFF", "#E3E6E8", "#C3C9CE", "#9AA3AB"],
    scalar: 5,
    startVelocity: 10,
    gravity: -0.15,
    decay: 0.86,
    ticks: 60,
  });
  // Older browsers can't draw an emoji here, so they only get the smoke.
  if (!window.OffscreenCanvas) {
    return;
  }
  const emoji = (text, scalar) => ({ shapes: [confetti.shapeFromText({ text, scalar })], scalar });
  confetti({
    ...burst,
    ...emoji("💸", 2.5),
    particleCount: 12,
    startVelocity: 22,
    gravity: 0.6,
    ticks: 110,
  });
  confetti({
    ...burst,
    ...emoji("💥", 8),
    particleCount: 1,
    startVelocity: 0,
    gravity: 0,
    ticks: 35,
  });
}
