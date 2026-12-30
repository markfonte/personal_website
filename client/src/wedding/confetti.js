import confetti from "canvas-confetti";

const LAUNCH_POINTS = [0, 0.25, 0.5, 0.75, 1];
const COLORS = ["#B0354F", "#E0708A", "#F09AAB", "#E3B04B", "#F3D38A"];

export function throwConfetti() {
  for (const x of LAUNCH_POINTS) {
    confetti({
      particleCount: 100,
      spread: 70,
      scalar: 1.2,
      ticks: 300,
      // Reaches the top of the screen, whatever its height.
      startVelocity: window.innerHeight / 10,
      origin: { x, y: 1 },
      colors: COLORS,
      // Falls behind the Spotify player, which nothing is allowed to cover.
      zIndex: 1200,
      disableForReducedMotion: true,
    });
  }
}
