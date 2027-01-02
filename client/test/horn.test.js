import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

const BEEP_BEEP = [100, 80, 140];
let honk;
let muteHorn;
let volumes;
let contexts;
let start;

class FakeNode {
  connect(next) {
    return next;
  }
  start() {}
}

// A horn is made once per page, so every test loads its own.
beforeEach(async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  volumes = [];
  contexts = [];
  Object.assign(globalThis, {
    AudioContext: class {
      currentTime = 5;
      asleep = false;
      constructor() {
        contexts.push(this);
      }
      resume() {
        return new Promise((resolve) => {
          start = async () => {
            this.asleep = false;
            await resolve();
          };
        });
      }
      suspend() {
        this.asleep = true;
      }
    },
    GainNode: class extends FakeNode {
      gain = {
        cancelScheduledValues: () => volumes.splice(0),
        setTargetAtTime: (value, time) => volumes.push([value > 0 ? "on" : "off", Math.round(time * 1000) - 5000]),
      };
    },
    BiquadFilterNode: FakeNode,
    OscillatorNode: FakeNode,
  });
  ({ honk, muteHorn } = await import(`../src/home/horn.js?${Math.random()}`));
});

test("it beeps twice, in the given rhythm", () => {
  honk(BEEP_BEEP);
  assert.deepEqual(volumes, [["on", 0], ["off", 100], ["on", 180], ["off", 320]]);
});

test("another tap starts over instead of adding a second horn", () => {
  honk(BEEP_BEEP);
  contexts[0].currentTime = 5.1;
  honk(BEEP_BEEP);
  assert.deepEqual(volumes, [["on", 100], ["off", 200], ["on", 280], ["off", 420]]);
  assert.equal(contexts.length, 1);
});

test("it stays quiet while music plays", () => {
  muteHorn(true);
  honk(BEEP_BEEP);
  assert.deepEqual(volumes, []);
  muteHorn(false);
  honk(BEEP_BEEP);
  assert.equal(volumes.length, 4);
});

test("it only goes to sleep after the last honk, even when headphones are slow to start", async (t) => {
  honk(BEEP_BEEP);
  t.mock.timers.tick(2000);
  assert.equal(contexts[0].asleep, false);
  await start();
  t.mock.timers.tick(900);
  honk(BEEP_BEEP);
  await start();
  t.mock.timers.tick(900);
  assert.equal(contexts[0].asleep, false);
  t.mock.timers.tick(100);
  assert.equal(contexts[0].asleep, true);
});

test("a browser without sound doesn't mind", () => {
  delete globalThis.AudioContext;
  honk(BEEP_BEEP);
  assert.deepEqual(volumes, []);
});
