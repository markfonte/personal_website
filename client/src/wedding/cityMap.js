// Places are [longitude, latitude], as in GeoJSON.
const MILE = { lng: 0.0168, lat: 0.0145 };
const ARC_STEPS = 96;

function boundsOf(points) {
  const [lngs, lats] = [0, 1].map((axis) => points.map((point) => point[axis]));
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
}

function isWithin([lng, lat], [[west, south], [east, north]], margin = { lng: 0, lat: 0 }) {
  return lng >= west - margin.lng && lng <= east + margin.lng && lat >= south - margin.lat && lat <= north + margin.lat;
}

// Picks the areas and the airport out of the map file.
export function readCity(data) {
  const areas = {};
  let airport;
  let airportName;
  for (const { properties, geometry } of data.features) {
    if (properties.kind === "area") {
      const [outline] = geometry.coordinates;
      const bounds = boundsOf(outline);
      areas[properties.id] = { outline, bounds, center: [0, 1].map((axis) => (bounds[0][axis] + bounds[1][axis]) / 2) };
    } else if (properties.kind === "terminal") {
      airport = geometry.coordinates;
      airportName = properties.name ?? "the airport";
    }
  }
  return { data, areas, airport, airportName };
}

const RADIANS = Math.PI / 180;
// The map's own units at zoom 0.
const WORLD = 512;

const toWorld = ([lng, lat]) => [
  (WORLD * (lng + 180)) / 360,
  (WORLD * (1 - Math.log(Math.tan((45 + lat / 2) * RADIANS)) / Math.PI)) / 2,
];
const toPlace = ([x, y]) => [
  (x * 360) / WORLD - 180,
  2 * (Math.atan(Math.exp(Math.PI * (1 - (2 * y) / WORLD))) / RADIANS - 45),
];
const turn = ([x, y], angle) => [
  x * Math.cos(angle) + y * Math.sin(angle),
  y * Math.cos(angle) - x * Math.sin(angle),
];

// How far the map's camera is from the middle of the map, next to the map's height.
const CAMERA_DISTANCE = 1.5;

// The camera that fills the map with these places. The map's own way fits a box around them, which leaves
// a lot of empty space once it's turned and tilted.
export function framed(places, { pitch, bearing, margin }, width, height) {
  const angle = bearing * RADIANS;
  const flat = Math.cos(pitch * RADIANS);
  const nearer = Math.sin(pitch * RADIANS) / (CAMERA_DISTANCE * height);
  const points = places.map((place) => turn(toWorld(place), angle));
  const [[west, north], [east, south]] = boundsOf(points);
  let [x, y] = [(west + east) / 2, (north + south) / 2];
  let scale = width / (east - west) / 2;
  // Tilting makes what's near bigger, so each round corrects what the one before it got wrong.
  for (let round = 0; round < 12; round += 1) {
    const [[left, top], [right, bottom]] = boundsOf(points.map((point) => {
      const [across, down] = [(point[0] - x) * scale, (point[1] - y) * scale];
      const depth = 1 - down * nearer;
      return [across / depth, (down * flat) / depth];
    }));
    const up = (top + bottom - margin.top + margin.bottom) / 2;
    const down = up / (flat + up * nearer);
    x += (((left + right) / 2) * (1 - down * nearer)) / scale;
    y += down / scale;
    scale *= Math.min((width - 2 * margin.side) / (right - left), (height - margin.top - margin.bottom) / (bottom - top));
  }
  return { center: toPlace(turn([x, y], -angle)), zoom: Math.log2(scale), pitch, bearing };
}

// The places in an area or up to about a mile from it.
export function nearby(city, areaId, places) {
  const area = city?.areas[areaId];
  return area
    ? places.filter((entry) => entry.area === areaId || (entry.place && isWithin(entry.place, area.bounds, MILE)))
    : [];
}

// A mile and a half each way from a place. Closer than that, the ones outside the city are on an almost empty map.
export function surroundings([lng, lat]) {
  const [across, down] = [MILE.lng * 1.5, MILE.lat * 1.5];
  return [[lng - across, lat], [lng + across, lat], [lng, lat - down], [lng, lat + down]];
}

// A curved path from the airport to an area, and the step where it gets there.
export function airportRoute({ airport }, { bounds, center }) {
  const bend = [
    (airport[0] + center[0]) / 2 + (center[1] - airport[1]) * 0.25,
    (airport[1] + center[1]) / 2 - (center[0] - airport[0]) * 0.25,
  ];
  const path = Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const t = step / ARC_STEPS;
    return [0, 1].map((axis) => (1 - t) ** 2 * airport[axis] + 2 * t * (1 - t) * bend[axis] + t ** 2 * center[axis]);
  });
  return { path, arrival: path.findIndex((point) => isWithin(point, bounds)) };
}
