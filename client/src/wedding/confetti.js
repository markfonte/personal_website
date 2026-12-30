import confetti from "canvas-confetti";
import { ROSE_GRID, ROSE_LINE_WIDTH, ROSE_PATHS } from "./rose.js";

const LAUNCH_POINTS = [0, 0.25, 0.5, 0.75, 1];
const COLORS = ["#B0354F", "#E0708A", "#F09AAB", "#E3B04B", "#F3D38A"];
const ROSE_SIZE = 64;

function launch(options) {
  for (const x of LAUNCH_POINTS) {
    confetti({
      spread: 70,
      ticks: 300,
      // Reaches the top of the screen, whatever its height.
      startVelocity: window.innerHeight / 10,
      origin: { x, y: 1 },
      // Falls behind the Spotify player, which nothing is allowed to cover.
      zIndex: 1200,
      disableForReducedMotion: true,
      ...options,
    });
  }
}

export function throwConfetti() {
  launch({ particleCount: 100, scalar: 1.2, colors: COLORS });
}

function roseShape(color) {
  const canvas = new OffscreenCanvas(ROSE_SIZE, ROSE_SIZE);
  const context = canvas.getContext("2d");
  context.scale(ROSE_SIZE / ROSE_GRID, ROSE_SIZE / ROSE_GRID);
  context.strokeStyle = color;
  context.lineWidth = ROSE_LINE_WIDTH;
  context.lineCap = "round";
  context.lineJoin = "round";
  ROSE_PATHS.forEach((path) => context.stroke(new Path2D(path)));
  return {
    type: "bitmap",
    bitmap: canvas.transferToImageBitmap(),
    // Centers the drawing on its spot.
    matrix: [1, 0, 0, 1, -ROSE_SIZE / 2, -ROSE_SIZE / 2],
  };
}

export function throwRoses(color) {
  // Older browsers can't draw the roses, so they get confetti.
  if (!window.OffscreenCanvas) {
    throwConfetti();
    return;
  }
  // Tumbling squashes them until they stop looking like roses.
  launch({ particleCount: 25, shapes: [roseShape(color)], flat: true });
}
