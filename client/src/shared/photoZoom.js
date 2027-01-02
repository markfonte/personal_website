export const MAX_ZOOM = 4;

const clamp = (value, lowest, highest) => Math.min(Math.max(value, lowest), highest);

export const WHOLE = { zoom: 1, x: 0, y: 0 };

// Moves and zooms a photo along with the fingers on it, so that what's under them stays there. `x` and `y` are
// how far things are from the middle of the screen, and `spread` is how far apart the fingers are.
export function follow(view, from, to) {
  const zoom = clamp((view.zoom * to.spread) / from.spread, 1, MAX_ZOOM);
  const growth = zoom / view.zoom;
  return {
    zoom,
    x: to.x - (from.x - view.x) * growth,
    y: to.y - (from.y - view.y) * growth,
  };
}

// Stops a zoomed photo at its edges, and centers it where it's smaller than the screen.
export function withinEdges({ zoom, x, y }, photo, screen) {
  const [across, down] = ["width", "height"].map((side) => Math.max((photo[side] * zoom - screen[side]) / 2, 0));
  return { zoom, x: clamp(x, -across, across), y: clamp(y, -down, down) };
}
