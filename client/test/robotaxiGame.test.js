import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  callCar,
  CROSSWALK,
  curb,
  duckSpots,
  findRoute,
  hurryDucks,
  lanes,
  newGame,
  pickUps,
  PITCH,
  places,
  play,
  spotsAhead,
  STREET,
} from "../src/home/robotaxiGame.js";

const FRAME = 1 / 60;
// From the middle of the car to someone on the curb.
const BY_THE_CURB = STREET / 4 + 0.35;
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const toStreet = ({ x, z }) => Math.min(...[x, z].map((at) => Math.abs(at - PITCH * Math.round(at / PITCH))));
// Lanes link to each other in circles, so a failing test could never print one.
const nameOf = ({ x, z, heading }) => `lane ${x},${z} heading ${heading}`;

// The same "random" choices on every run.
beforeEach(() => {
  let seed = 1;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
});

// Plays for a while, calling the car for a random waiting rider now and then.
function playFor(seconds, { cruising = true, callEvery = 3, frame = FRAME, onFrame = () => {} } = {}) {
  const steps = [];
  const game = newGame({ cruising, onChange: (rider) => steps.push({ rider, ...rider }) });
  for (let time = 0; time < seconds; time += frame) {
    if (callEvery && Math.random() < frame / callEvery) {
      callCar(game, game.riders[Math.floor(Math.random() * game.riders.length)]);
    }
    play(game, frame);
    onFrame(game);
  }
  return { game, steps };
}

test("the car can get from any lane to any other without turning around", () => {
  assert.equal(lanes.length, 16);
  for (const from of lanes) {
    for (const to of lanes) {
      const route = findRoute(from, to);
      assert.equal(nameOf(route.at(-1)), nameOf(to));
      route.forEach((lane, i) => assert.ok((route[i - 1] ?? from).next.includes(lane)));
    }
  }
  assert.ok(lanes.every((lane) => lane.next.every((next) => Math.abs(next.heading - lane.heading) !== 2)));
});

test("the car drives smoothly and stays on the streets", () => {
  let last;
  playFor(3600, {
    onFrame: ({ car }) => {
      assert.ok(toStreet(car) < STREET / 2, `off the street at ${car.x}, ${car.z}`);
      if (last) {
        assert.ok(apart(car, last) < 10.1 * FRAME, `jumped ${apart(car, last)}`);
        assert.ok(Math.cos(car.angle - last.angle) > 0.99, `spun from ${last.angle} to ${car.angle}`);
        assert.ok(last.speed - car.speed < 0.7, `braked from ${last.speed} to ${car.speed}`);
      }
      last = { ...car };
    },
  });
});

test("riders get picked up where they wait and dropped off where they asked", () => {
  let rides = 0;
  const { game, steps } = playFor(600, {
    onFrame: ({ car, rider }) => {
      if (rider?.state === "boarding") {
        assert.ok(Math.abs(apart(car, curb(rider.lane)) - BY_THE_CURB) < 0.02);
      }
      if (rider?.state === "arrived") {
        assert.ok(Math.abs(apart(car, curb(rider.place.lane)) - BY_THE_CURB) < 0.02);
      }
    },
  });
  const next = {
    waiting: ["called", "left"],
    called: ["boarding", "left"],
    boarding: ["riding"],
    riding: ["arrived"],
    arrived: ["waiting"],
    left: ["waiting"],
  };
  for (const rider of game.riders) {
    const states = steps.filter((step) => step.rider === rider).map((step) => step.state);
    states.forEach((state, i) => assert.ok(next[states[i - 1] ?? "waiting"].includes(state)));
    rides += states.filter((state) => state === "arrived").length;
  }
  assert.ok(rides > 40, `only ${rides} rides in ten minutes`);
});

test("riders get picked up in the order they called", () => {
  const { steps } = playFor(600, { callEvery: 1 });
  const looks = (state) => steps.filter((step) => step.state === state).map((step) => step.look);
  const boarded = looks("boarding");
  const stayed = looks("called").filter((look) => !looks("left").includes(look));
  assert.ok(boarded.length > 40);
  assert.deepEqual(boarded, stayed.slice(0, boarded.length));
});

test("riders know their turn as soon as they call, and move up when someone gets in", () => {
  const turns = [];
  const game = newGame({ cruising: true, onChange: (rider) => turns.push(pickUps(game).indexOf(rider)) });
  [2, 0, 1].forEach((i) => callCar(game, game.riders[i]));
  assert.deepEqual(turns, [0, 1, 2]);
  while (game.riders[2].state === "called") {
    play(game, FRAME);
  }
  assert.deepEqual(
    pickUps(game).map((rider) => game.riders.indexOf(rider)),
    [0, 1],
  );
});

test("the rainbow follows the streets from the car to its next stop", () => {
  let rainbows = 0;
  playFor(120, {
    onFrame: ({ car, rider }) => {
      if (!rider || !car.road.length) {
        return;
      }
      const spots = spotsAhead(car, 201);
      const gaps = spots.slice(1).map((spot, i) => apart(spot, spots[i]));
      const target = curb(rider.state === "called" ? rider.lane : rider.place.lane);
      assert.ok(apart(spots[0], car) < 0.001);
      assert.ok(Math.abs(apart(spots.at(-1), target) - BY_THE_CURB) < 0.001);
      assert.ok(spots.every((spot) => toStreet(spot) < STREET / 2));
      assert.ok(Math.min(...gaps) > 0.95 * Math.max(...gaps));
      const length = gaps.reduce((sum, gap) => sum + gap, 0);
      assert.ok(Math.abs(spots[0].toGo / length - 1) < 0.01 && spots.at(-1).toGo === 0);
      rainbows += 1;
    },
  });
  assert.ok(rainbows > 1000);
});

test("after a ride, the car moves on while the rider stays long enough to read the stars", () => {
  const game = newGame({ cruising: true, onChange: () => {} });
  const [first, second] = game.riders;
  let seconds = 0;
  const playUntil = (isTrue) => {
    while (!isTrue() && seconds < 100) {
      play(game, FRAME);
      seconds += FRAME;
    }
  };
  callCar(game, first);
  callCar(game, second);
  playUntil(() => first.state === "arrived");
  seconds = 0;
  playUntil(() => game.car.speed > 0);
  assert.ok(seconds < 1, `the car waited for ${seconds} seconds`);
  playUntil(() => first.state === "waiting");
  assert.ok(seconds > 2 && seconds < 3, `the stars were there for ${seconds} seconds`);
});

test("riders wait apart from each other, and want to go to different places", () => {
  playFor(600, {
    callEvery: 1,
    onFrame: ({ riders }) => {
      const waiting = riders.filter((rider) => rider.state === "waiting" || rider.state === "called");
      for (const rider of waiting) {
        assert.notEqual(rider.place.id, rider.lane.place.id);
        assert.ok(places.every((place) => place.lane !== rider.lane));
        for (const other of waiting.filter((one) => one !== rider)) {
          assert.ok(apart(curb(rider.lane), curb(other.lane)) >= 4);
          assert.notEqual(rider.place.id, other.place.id);
        }
      }
    },
  });
});

test("there is always a free curb for the next rider", () => {
  for (let i = 0; i < 5000; i++) {
    const { riders } = newGame({ cruising: true, onChange: () => {} });
    assert.ok(riders.every((rider) => rider.lane && rider.place));
  }
});

test("without cruising, the car stays parked until someone calls it", () => {
  const game = newGame({ cruising: false, onChange: () => {} });
  const start = { ...game.car };
  const wait = () => {
    for (let frame = 0; frame < 900; frame++) {
      play(game, FRAME);
    }
  };
  wait();
  assert.equal(apart(game.car, start), 0);

  const { lane } = game.riders[0].place;
  callCar(game, game.riders[0]);
  wait();
  assert.equal(nameOf(game.car.lane), nameOf(lane));
  assert.equal(game.car.speed, 0);
});

test("nobody loses patience and no ducks cross until someone calls the car", () => {
  const { game, steps } = playFor(600, { callEvery: 0 });
  assert.equal(steps.length, 0);
  assert.ok(game.riders.every((rider) => rider.patience === 1));
});

test("everything calms down soon after someone stops playing", () => {
  const { game } = playFor(120);
  let quiet = 0;
  game.onChange = () => {
    quiet = 0;
  };
  for (let time = 0; time < 600; time += FRAME) {
    play(game, FRAME);
    quiet += FRAME;
  }
  assert.ok(quiet > 540, `something still happened after ${600 - quiet} seconds`);
});

test("a rider who waits too long gives one star, and someone new comes", () => {
  const game = newGame({ cruising: true, onChange: () => {} });
  const [ignored, ...others] = game.riders;
  const { look } = ignored;
  let seconds = 0;
  const playUntil = (state) => {
    while (ignored.state !== state && seconds < 100) {
      others.forEach((rider) => callCar(game, rider));
      play(game, FRAME);
      seconds += FRAME;
    }
  };
  playUntil("left");
  assert.ok(seconds > 30 && seconds < 45, `left after ${seconds} seconds`);
  assert.equal(ignored.stars, 1);
  playUntil("waiting");
  assert.equal(ignored.patience, 1);
  assert.notEqual(ignored.look, look);
});

test("the car skips someone who walked off while in line", () => {
  const game = newGame({ cruising: true, onChange: () => {} });
  const [, second, third] = game.riders;
  game.riders.forEach((rider) => callCar(game, rider));
  second.patience = 0.05;
  for (let time = 0; time < 60 && game.rider !== third; time += FRAME) {
    play(game, FRAME);
    assert.ok(game.rider !== second);
  }
  assert.ok(game.rider === third);
});

test("nobody walks off once the car is on its way to them", () => {
  let onTheWay;
  let late = 0;
  // Calls so rarely that many riders are almost out of patience.
  playFor(3600, {
    callEvery: 12,
    onFrame: ({ rider }) => {
      assert.notEqual(onTheWay?.state, "left");
      late += rider?.state === "boarding" && rider.patience === 0;
      onTheWay = rider;
    },
  });
  assert.ok(late > 0);
});

test("the quicker the pick-up, the more stars", () => {
  const { steps } = playFor(3600, { callEvery: 8 });
  const arrived = steps.filter((step) => step.state === "arrived").sort((a, b) => b.patience - a.patience);
  assert.deepEqual([...new Set(arrived.map((step) => step.stars))], [5, 4, 3]);
});

test("the car always stops for the ducks, who use the crosswalks and don't stay for long", () => {
  for (const frame of [FRAME, 0.1]) {
    let crossings = 0;
    let seconds = 0;
    playFor(1800, {
      callEvery: 1,
      frame,
      onFrame: ({ car, ducks }) => {
        crossings += Boolean(ducks && !seconds);
        seconds = ducks ? seconds + frame : 0;
        assert.ok(seconds < 6);
        const onStreet = ducks ? duckSpots(ducks).filter(({ done }) => done > 0 && done < 1) : [];
        for (const duck of onStreet) {
          assert.ok(apart(car, duck) > 1.45, `${apart(car, duck)} from a duck`);
          assert.ok(Math.max(Math.abs(duck.x), Math.abs(duck.z)) < CROSSWALK + 0.01);
        }
      },
    });
    assert.ok(crossings > 40, `only ${crossings} crossings in half an hour`);
  }
});

test("ducks run when they're hurried", () => {
  const cross = (hurried) => {
    const game = newGame({ cruising: true, onChange: () => {} });
    let seconds = 0;
    for (let time = 0; time < 300 && !(seconds && !game.ducks); time += FRAME) {
      game.riders.forEach((rider) => callCar(game, rider));
      if (hurried) {
        hurryDucks(game);
      }
      play(game, FRAME);
      seconds += game.ducks ? FRAME : 0;
    }
    return seconds;
  };
  assert.ok(cross(true) > 0);
  assert.ok(cross(true) < cross(false) / 3);
});
