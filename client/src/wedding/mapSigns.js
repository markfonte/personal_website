export const HEAD = 34;
export const GAP = 4;
export const SHORTEST_STEM = 12;
const STEM = 12;
const ROUNDS = 3;
// Pixels a sign can cover before it counts as crowded.
const TOLERANCE = 40;

function overlap(a, b) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
}

const covers = (boxes, others) => boxes.reduce((sum, box) => (
  others.reduce((total, other) => total + overlap(box, other), sum)
), 0);

const outside = (boxes, frame) => boxes.reduce((sum, box) => sum + box.width * box.height - overlap(box, frame), 0);

export const centeredOn = ({ x, y }, { width, height }) => ({ x: x - width / 2, y: y - height / 2, width, height });

export function boxAround(points, margin = 0) {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  const [x, y] = [Math.min(...xs) - margin, Math.min(...ys) - margin];
  return { x, y, width: Math.max(...xs) + margin - x, height: Math.max(...ys) + margin - y };
}

// Counts the sides to the right of a point. An odd number means it's inside the outline.
const isInside = ({ x, y }, outline) => outline.filter((a, index) => {
  const b = outline.at(index - 1);
  return (a.y > y) !== (b.y > y) && x < a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);
}).length % 2 === 1;

// The part of an outline that's inside a box, cut off one side at a time.
function clip(outline, { x, y, width, height }) {
  const sides = [(p) => p.x - x, (p) => x + width - p.x, (p) => p.y - y, (p) => y + height - p.y];
  return sides.reduce((points, depth) => points.flatMap((point, index) => {
    const before = points.at(index - 1);
    const [from, to] = [depth(before), depth(point)];
    const cut = from / (from - to);
    const edge = { x: before.x + (point.x - before.x) * cut, y: before.y + (point.y - before.y) * cut };
    return [...(from > 0 !== to > 0 ? [edge] : []), ...(to > 0 ? [point] : [])];
  }), outline);
}

const fitsInside = ({ x, y, width, height }, outline) => [0, 1].every((right) => [0, 1].every((down) => (
  isInside({ x: x + right * width, y: y - GAP + down * (height + 2 * GAP) }, outline)
)));

// Each of these lists the spots a sign can go, with the boxes it would fill on the screen. A lower cost is a better spot,
// next to 1 for each pixel of something else it covers.

// A round head on a stem, with its text to one side.
export function pinSpots({ x, y }, { width, height }, head = HEAD) {
  return [0, 19, 38, 57, 76].map((extra) => SHORTEST_STEM + extra).flatMap((lift) => {
    const middle = y - lift - head / 2;
    const beside = head / 2 + GAP;
    return [["right", x + beside], ["left", x - beside - width]].map(([side, left], index) => ({
      lift,
      side,
      cost: (lift - SHORTEST_STEM) * 2 + index * 20,
      boxes: [
        centeredOn({ x, y: middle }, { width: head, height: head }),
        { x: left, y: middle - height / 2, width, height },
        // Wider than it looks, so that text keeps clear of it.
        { x: x - STEM / 2, y: y - lift, width: STEM, height: lift },
      ],
    }));
  });
}

// An area's name, inside the part of it that shows, near the top if there's room, or else against its outline.
export function nameSpots(center, outline, size, frame) {
  const { width, height } = size;
  const spot = (x, y, cost) => (
    { offset: [x - center.x, y - center.y], cost, boxes: [centeredOn({ x, y }, size)] }
  );
  const visible = clip(outline, frame);
  const { x: left, y: top, width: wide, height: tall } = boxAround(visible);
  const within = Array.from({ length: Math.floor(tall / 10) }, (_, step) => spot(left + wide / 2, top + step * 10, step * 4))
    // The name's round ends can touch the outline.
    .filter(({ boxes: [box] }) => fitsInside({ ...box, x: box.x + height / 2, width: width - height }, visible));
  const against = outline.filter((_, index) => index % Math.ceil(outline.length / 24) === 0).map((point) => {
    const [across, down] = [point.x - center.x, point.y - center.y];
    const reach = Math.max(Math.abs(across), Math.abs(down));
    return spot(point.x + (across / reach) * (width / 2 + GAP), point.y + (down / reach) * (height / 2 + GAP), 100);
  });
  return [...within, ...against];
}

// A label on the line to an area, or right next to it, just before it gets there or else further along.
export function routeSpots(points, arrival, size) {
  const beside = size.height / 2 + 6;
  return points.flatMap(({ x, y }, index) => [0, -beside, beside].map((down) => ({
    index,
    offset: [0, down],
    cost: Math.abs(index - arrival) * 4 + (index < arrival ? 0 : 20) + Math.abs(down) * 2,
    boxes: [centeredOn({ x, y: y + down }, size)],
  })));
}

// A list in the middle of its area, or a little off to make room. It only leaves the area when it's too big for it,
// and then as little as it can.
export function listSpots(center, outline, size) {
  const steps = [0, 20, -20, 40, -40, 60, -60];
  const around = boxAround(outline);
  const spots = steps.flatMap((down) => steps.map((across) => {
    const boxes = [centeredOn({ x: center.x + across, y: center.y + down }, size)];
    return { offset: [across, down], cost: Math.abs(across) + Math.abs(down) + outside(boxes, around), boxes };
  }));
  const within = spots.filter(({ boxes: [box] }) => fitsInside(box, outline));
  return within.length > 0 ? within : spots;
}

const rankOf = ({ rank = 0 }) => rank;

// Settles the signs one by one, a few times over so that they make room for each other. Signs only work around
// the ones that matter as much or more, and not around those that get left out.
function settle(signs, fixed, frame) {
  const chosen = new Map();
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const sign of signs) {
      const others = signs.filter((other) => other !== sign && rankOf(other) <= rankOf(sign))
        .map((other) => (rankOf(other) > 0 && chosen.get(other)?.crowded ? null : chosen.get(other)))
        .flatMap((spot) => spot?.boxes ?? []);
      let best;
      for (const spot of sign.spots) {
        const covered = covers(spot.boxes, [...fixed, ...others, ...(sign.avoid ?? [])]) + outside(spot.boxes, frame);
        const total = covered + spot.cost;
        if (!best || total < best.total) {
          best = { ...spot, total, crowded: covered > TOLERANCE };
        }
      }
      chosen.set(sign, best);
    }
  }
  return { chosen, total: [...chosen.values()].reduce((sum, spot) => sum + spot.total, 0) };
}

// Finds the spot for each sign where they cover the least of each other. The first to choose limits the rest,
// so every sign gets a turn at that. A sign with a rank above 0 is optional, so leave it out if it's crowded.
export function arrange({ signs, fixed, frame }) {
  const { chosen } = signs
    .map((_, start) => settle([...signs.slice(start), ...signs.slice(0, start)], fixed, frame))
    .reduce((best, result) => (result.total < best.total ? result : best));
  return Object.fromEntries([...chosen].map(([{ id }, spot]) => [id, spot]));
}
