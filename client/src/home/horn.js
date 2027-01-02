// Like a car's horn, it plays two notes at once.
const NOTES = [500, 625];
const LOUDNESS = 0.2;
// Without these, it would click and buzz.
const FADE_SECONDS = 0.008;
const HIGHEST = 3000;
const REST_MS = 1000;

let horn;
let resting;
let muted = false;

export function muteHorn(mute) {
  muted = mute;
}

function buildHorn() {
  const context = new AudioContext();
  const volume = new GainNode(context, { gain: 0 });
  volume.connect(new BiquadFilterNode(context, { type: "lowpass", frequency: HIGHEST })).connect(context.destination);
  for (const frequency of NOTES) {
    const note = new OscillatorNode(context, { type: "sawtooth", frequency });
    note.connect(volume);
    note.start();
  }
  return { context, volume: volume.gain };
}

// Honks for a list of milliseconds: on, off, on and so on. Browsers only allow it right after a tap, and an iPhone
// that's on silent stays silent.
export function honk(pattern) {
  if (muted || !globalThis.AudioContext) {
    return;
  }
  horn ??= buildHorn();
  const { context, volume } = horn;
  volume.cancelScheduledValues(0);
  let time = context.currentTime;
  [...pattern, 0].forEach((ms, i) => {
    volume.setTargetAtTime(i % 2 ? 0 : LOUDNESS, time, FADE_SECONDS);
    time += ms / 1000;
  });
  // Wireless headphones can take a moment to start. Afterwards, even a silent horn would keep a computer awake.
  context.resume().then(() => {
    clearTimeout(resting);
    resting = setTimeout(() => context.suspend(), REST_MS);
  });
}
