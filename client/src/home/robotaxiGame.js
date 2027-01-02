// The rules of the robotaxi game, without any drawing. Distances are in units, and the car is about 2 long.
export const BLOCK = 4;
export const STREET = 2.2;
// From the middle of one crossing to the middle of the next.
export const PITCH = BLOCK + STREET;
// From the middle of the city to the middle of its crosswalks.
export const CROSSWALK = STREET / 2 + 0.4;

const LANE = STREET / 4;
const TURN_START = STREET / 2 + 0.25;
const HALF = PITCH / 2 - TURN_START;
const CRUISING_SPEED = 2.6;
const TOP_SPEED = 10;
const TURNING_SPEED = 5.5;
const SPEEDING_UP = 12;
const BRAKING = 12;
const RIDERS = 3;
const ROOM_BETWEEN_RIDERS = 4;
const STOP_SECONDS = 0.8;
const PATIENCE_SECONDS = 34;
// How long riders stay after giving their stars.
export const RATING_SECONDS = 2.3;
const DUCK_SPEED = 0.8;
const HURRIED_DUCK_SPEED = 3;
// From one sidewalk to the other, and how far behind the first duck each of them walks.
const DUCK_WALK = STREET + 0.4;
const DUCK_GAPS = [0, 0.55, 0.95, 1.35];

// `x` and `z` say which corner of the city a place is in, and `heading` how the car faces when it drops someone off there.
// These headings keep most rides short.
export const places = [
  { id: "gym", name: "the gym", x: -1, z: 1, heading: 2, tall: true },
  { id: "court", name: "the court", x: 1, z: 1, heading: 0 },
  { id: "library", name: "the library", x: 1, z: -1, heading: 1, tall: true },
  { id: "campus", name: "campus", x: -1, z: -1, heading: 2 },
];

// Headings are quarter turns to the right.
const headings = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
// A lane is one direction of a street, from one of the nine crossings to the next. Every lane has a place on its right,
// so the streets along the edge of the city are one-way.
export const lanes = [-1, 0, 1]
  .flatMap((x) => [-1, 0, 1].flatMap((z) => headings.map(([dx, dz], heading) => ({ x, z, dx, dz, heading }))))
  .map((lane) => {
    const { x, z, dx, dz } = lane;
    return { ...lane, place: places.find((place) => place.x === 2 * x + dx - dz && place.z === 2 * z + dz + dx) };
  })
  .filter((lane) => lane.place);

for (const lane of lanes) {
  lane.next = lanes.filter(
    ({ x, z, heading }) =>
      x === lane.x + lane.dx && z === lane.z + lane.dz && heading !== (lane.heading + 2) % 4,
  );
}
for (const place of places) {
  place.lane = lanes.find((lane) => lane.place === place && lane.heading === place.heading);
}
// Riders don't wait where others get dropped off, or behind a tall place, where nobody would see them.
const waitingLanes = lanes.filter(
  ({ place, heading }) => heading !== place.heading && !(place.tall && (heading === 0 || heading === 3)),
);

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// A spot along a lane, `right` units from the middle of the street.
const spotBy = ({ x, z, dx, dz }, distance, right) => ({
  x: x * PITCH + dx * distance - dz * right,
  z: z * PITCH + dz * distance + dx * right,
});

// Where people stand to get in and out, or a bit further along the sidewalk.
export const curb = (lane, along = 0) => spotBy(lane, PITCH / 2 + along, STREET / 2 + 0.35);

// Where every duck is, and how much of its walk is done.
export const duckSpots = ({ lane, walked }) =>
  DUCK_GAPS.map((gap) => {
    const done = Math.min(Math.max((walked - gap) / DUCK_WALK, 0), 1);
    return { ...spotBy(lane, PITCH - CROSSWALK, (done - 0.5) * DUCK_WALK), done };
  });

// The shortest way from one lane to another, without turning around in the street. Leaves out the first lane.
export function findRoute(from, to) {
  const cameFrom = new Map(from.next.map((lane) => [lane, null]));
  // The loop also reaches the lanes added along the way, nearest first.
  for (const lane of cameFrom.keys()) {
    for (const next of lane.next) {
      if (!cameFrom.has(next)) {
        cameFrom.set(next, lane);
      }
    }
  }
  const route = [];
  for (let lane = to; lane; lane = cameFrom.get(lane)) {
    route.unshift(lane);
  }
  return route;
}

// The road ahead is a list of pieces. Each one is straight or part of a circle, and ends on its `lane`.
const straight = (lane, from, length) => ({
  ...spotBy(lane, from, LANE),
  angle: (lane.heading * Math.PI) / 2,
  curve: 0,
  length,
  lane,
});

const toMiddle = (lane) => ({ ...straight(lane, TURN_START, HALF), endsInMiddle: true });
const toCrossing = (lane) => ({ ...straight(lane, PITCH / 2, HALF), beforeCrossing: true });

function crossing(lane, next) {
  const ahead = { ...straight(lane, PITCH - TURN_START, 2 * TURN_START), lane: next };
  if (next.heading === lane.heading) {
    return ahead;
  }
  const right = next.heading === (lane.heading + 1) % 4;
  const radius = right ? TURN_START - LANE : TURN_START + LANE;
  return { ...ahead, curve: (right ? 1 : -1) / radius, length: (radius * Math.PI) / 2 };
}

// From the middle of one lane to the middle of the last one on the route.
const roadAlong = (from, route) =>
  route.flatMap((next, i) => {
    const lane = route[i - 1] ?? from;
    return [toCrossing(lane), crossing(lane, next), toMiddle(next)];
  });

function spotOnRoad({ x, z, angle, curve }, distance) {
  if (!curve) {
    return { x: x + Math.cos(angle) * distance, z: z + Math.sin(angle) * distance, angle };
  }
  const turned = angle + curve * distance;
  return {
    x: x + (Math.sin(turned) - Math.sin(angle)) / curve,
    z: z - (Math.cos(turned) - Math.cos(angle)) / curve,
    angle: turned,
  };
}

// Evenly spaced spots along the road, from the car to its next stop, and how far it still is from each of them.
export function spotsAhead({ road, done }, count) {
  const length = road.reduce((sum, piece) => sum + piece.length, -done);
  const ahead = [...road];
  let distance = done;
  return Array.from({ length: count }, (_, i) => {
    while (ahead.length > 1 && distance > ahead[0].length) {
      distance -= ahead.shift().length;
    }
    const spot = spotOnRoad(ahead[0], Math.min(distance, ahead[0].length));
    distance += length / (count - 1);
    return { ...spot, toGo: length * (1 - i / (count - 1)) };
  });
}

const stoppingDistance = ({ speed }) => speed ** 2 / (2 * BRAKING);

// Sends the car to the middle of a lane. If it's already in a crossing, it finishes that turn first.
function sendTo(car, target) {
  const [here] = car.road;
  if (here?.beforeCrossing) {
    car.road = [here, ...roadAlong(here.lane, findRoute(here.lane, target)).slice(1)];
    return;
  }
  const kept = car.road.slice(0, car.road.findIndex((piece) => piece.endsInMiddle) + 1);
  const lane = kept.at(-1)?.lane ?? car.lane;
  const left = kept.reduce((sum, piece) => sum + piece.length, -car.done);
  const canStop = left >= stoppingDistance(car);
  car.road = lane === target && canStop ? kept : [...kept, ...roadAlong(lane, findRoute(lane, target))];
}

// Slow enough for every turn ahead, and to stop where the road ends or the ducks cross.
function safeSpeed({ car, rider, ducks }) {
  const topSpeed = rider ? TOP_SPEED : CRUISING_SPEED;
  let limit = topSpeed;
  let ahead = -car.done;
  for (const piece of car.road) {
    // The car can stop a tiny bit late.
    if (piece.beforeCrossing && piece.lane === ducks?.lane && ahead > -0.1) {
      break;
    }
    const pieceLimit = piece.curve ? TURNING_SPEED : topSpeed;
    limit = Math.min(limit, Math.sqrt(pieceLimit ** 2 + 2 * BRAKING * Math.max(ahead, 0)));
    ahead += piece.length;
  }
  return Math.min(limit, Math.sqrt(2 * BRAKING * Math.max(ahead, 0)));
}

function advance(game, seconds) {
  const { car } = game;
  car.speed = Math.min(car.speed + SPEEDING_UP * seconds, safeSpeed(game));
  car.done += car.speed * seconds;
  while (car.road.length > 1 && car.done >= car.road[0].length) {
    car.done -= car.road.shift().length;
  }
  const [piece] = car.road;
  Object.assign(car, spotOnRoad(piece, Math.min(car.done, piece.length)), { lane: piece.lane });
  if (car.road.length === 1 && piece.length - car.done < 0.001) {
    Object.assign(car, { road: [], done: 0, speed: 0 });
  }
}

function change(game, rider, state) {
  Object.assign(rider, { state, seconds: 0 });
  game.onChange(rider);
}

// Puts a new rider on a free curb, away from the others. Everyone wants to go somewhere different.
function welcome(game, rider) {
  const others = game.riders.filter((other) => other !== rider);
  const isFree = (lane) =>
    others.every((other) => {
      const [here, there] = [curb(lane), curb(other.lane)];
      return Math.hypot(here.x - there.x, here.z - there.z) >= ROOM_BETWEEN_RIDERS;
    });
  rider.lane = pick(waitingLanes.filter(isFree));
  rider.place = pick(
    places.filter((place) => place !== rider.lane.place && others.every((other) => other.place !== place)),
  );
  rider.look = Math.random();
  rider.patience = 1;
  change(game, rider, "waiting");
}

function nextRider(game) {
  game.rider = game.queue.shift();
  if (game.rider) {
    sendTo(game.car, game.rider.lane);
  }
}

// Five stars for a quick pick-up, and fewer for a slow one.
export const starsFor = ({ patience }) => 3 + (patience > 0.2) + (patience > 0.4);

// Riders who just gave their stars.
export const isRated = ({ state }) => state === "arrived" || state === "left";

// Walks off when there's no patience left, unless the car is already on its way.
function losePatience(game, rider, seconds) {
  rider.patience = Math.max(rider.patience - seconds / PATIENCE_SECONDS, 0);
  if (!rider.patience && rider !== game.rider) {
    game.queue = game.queue.filter((other) => other !== rider);
    rider.stars = 1;
    change(game, rider, "left");
  }
}

// Only the crossing in the middle of the city has crosswalks.
const endsAtCrosswalk = ({ x, z, dx, dz }) => x + dx === 0 && z + dz === 0;

// The next lane with a crosswalk, if the car can still stop for it.
function crosswalkAhead(car) {
  let ahead = -car.done;
  for (const { beforeCrossing, lane, length } of car.road) {
    if (beforeCrossing && endsAtCrosswalk(lane) && ahead >= stoppingDistance(car)) {
      return lane;
    }
    ahead += length;
  }
  return null;
}

// Now and then, ducks cross the street in front of the car.
function moveDucks(game, seconds) {
  const { car, ducks } = game;
  if (ducks) {
    ducks.walked += (ducks.hurried ? HURRIED_DUCK_SPEED : DUCK_SPEED) * seconds;
    if (ducks.walked >= DUCK_WALK + DUCK_GAPS.at(-1)) {
      Object.assign(game, { ducks: null, untilDucks: 10 + Math.random() * 15 });
      game.onChange();
    }
    return;
  }
  game.untilDucks -= seconds;
  const lane = game.untilDucks < 0 && crosswalkAhead(car);
  if (lane) {
    game.ducks = { lane, walked: 0 };
    game.onChange();
  }
}

export function hurryDucks(game) {
  if (game.ducks) {
    game.ducks.hurried = true;
    game.onChange();
  }
}

// A rider is "waiting", then "called", "boarding", "riding" and "arrived", or "left" after waiting too long.
// `onChange` hears about every step, and about the ducks.
// Without cruising, the car stays parked until someone calls it.
export function newGame({ cruising, onChange }) {
  const { lane } = pick(places);
  const car = { lane, road: [], done: 0, speed: 0, ...spotOnRoad(toCrossing(lane), 0) };
  const game = { car, riders: [], queue: [], ducks: null, untilDucks: 8, cruising, onChange: () => {} };
  for (let i = 0; i < RIDERS; i++) {
    const rider = {};
    welcome(game, rider);
    game.riders.push(rider);
  }
  return Object.assign(game, { onChange });
}

// The riders who called the car, in the order it picks them up.
export const pickUps = ({ rider, queue }) => [rider, ...queue].filter((one) => one?.state === "called");

export function callCar(game, rider) {
  if (rider.state !== "waiting") {
    return;
  }
  game.queue.push(rider);
  if (!game.rider) {
    nextRider(game);
  }
  change(game, rider, "called");
}

function atCurb(game, rider) {
  if (rider.state === "called") {
    rider.stars = starsFor(rider);
    change(game, rider, "boarding");
  } else if (rider.state === "riding") {
    change(game, rider, "arrived");
  } else if (rider.seconds >= STOP_SECONDS) {
    if (rider.state === "boarding") {
      change(game, rider, "riding");
      sendTo(game.car, rider.place.lane);
    } else {
      nextRider(game);
    }
  }
}

// Moves everything ahead by a moment. Ducks and impatient riders only matter while the car has someone to pick up or
// drop off, so nothing goes wrong when nobody plays.
export function play(game, seconds) {
  const { car, riders } = game;
  for (const rider of riders) {
    rider.seconds += seconds;
    if (isRated(rider) && rider.seconds >= RATING_SECONDS) {
      welcome(game, rider);
    } else if (game.rider && ["waiting", "called"].includes(rider.state)) {
      losePatience(game, rider, seconds);
    }
  }
  if (game.rider) {
    moveDucks(game, seconds);
  }
  while (!game.rider && game.cruising && car.road.length < 6) {
    const lane = car.road.at(-1)?.lane ?? car.lane;
    car.road.push(...roadAlong(lane, [pick(lane.next)]));
  }
  if (car.road.length) {
    advance(game, seconds);
  }
  if (!car.road.length && game.rider) {
    atCurb(game, game.rider);
  }
}
