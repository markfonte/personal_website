const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Database = require('better-sqlite3');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spotify-test-'));
process.env.WEDDING_PASSWORD = 'test-password';
process.env.WEDDING_ADMIN_PASSWORD = 'test-admin-password';
process.env.WEDDING_CONTENT_FILE = path.join(dir, 'content.json');
process.env.WEDDING_GUESTS_FILE = path.join(dir, 'guests.json');
process.env.DB_PATH = path.join(dir, 'test.sqlite3');
process.env.SPOTIFY_CLIENT_ID = 'test-id';
process.env.SPOTIFY_CLIENT_SECRET = 'test-secret';

fs.writeFileSync(process.env.WEDDING_GUESTS_FILE, JSON.stringify([
  { id: 'jordan-party', guests: [{ id: 'jordan', name: 'Jordan Sample' }] },
]));
const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'sql', 'create_personal_website.sql'), 'utf8');
new Database(process.env.DB_PATH).exec(schema).close();

const TRACK_URL = 'https://open.spotify.com/track/';
const idOf = (name) => name.padEnd(22, '0');
const linkOf = (name) => TRACK_URL + idOf(name);

// Made-up songs, named after the search or id that returns them.
function track(id, name) {
  return {
    id,
    name,
    artists: [{ name: 'The Placeholders' }, { name: 'DJ Fixture' }],
    album: { images: [{ url: 'https://img.test/large' }, { url: 'https://img.test/small' }] },
  };
}

function song(id, title) {
  return { link: TRACK_URL + id, title, artists: 'The Placeholders, DJ Fixture', image: 'https://img.test/small' };
}

let spotifyCalls;
let answer;
const realFetch = globalThis.fetch;
globalThis.fetch = async function (url, options) {
  const { hostname, pathname, searchParams } = new URL(url);
  if (!hostname.endsWith('spotify.com')) {
    return realFetch(url, options);
  }
  const call = { path: pathname, params: Object.fromEntries(searchParams), headers: options.headers };
  spotifyCalls.push(call);
  return answer(call);
};

function reply(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers });
}

function defaultAnswer({ path: called, params }) {
  if (called === '/api/token') {
    return reply({ access_token: 'token-' + spotifyCalls.length, expires_in: 3600 });
  }
  if (called === '/v1/tracks') {
    return reply({ tracks: params.ids.split(',').map((id) => (id.startsWith('gone') ? null : track(id, 'Song ' + id))) });
  }
  return reply({ tracks: { items: [track(idOf('found'), params.q)] } });
}

const app = require('../app.js');
let server;
let base;
let guest;
let admin;

async function post(route, body, cookie) {
  const res = await realFetch(base + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}

const callsTo = (called) => spotifyCalls.filter((call) => call.path === called);

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://localhost:${server.address().port}/api/wedding`;
  guest = (await post('/login', { password: 'test-password' })).cookie;
  admin = (await post('/admin/login', { password: 'test-admin-password' })).cookie;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  spotifyCalls = [];
  answer = defaultAnswer;
});

test('song search and details need a login', async () => {
  assert.equal((await post('/songs/search', { text: 'locked out' })).status, 401);
  assert.equal((await post('/songs/find', { links: [] })).status, 401);
  assert.equal((await post('/admin/songs/find', { links: [] }, guest)).status, 401);
  assert.equal((await post('/admin/songs/find', { links: [] }, admin)).status, 200);
  assert.deepEqual(spotifyCalls, []);
});

test('a search returns songs, never the credentials or token, and repeats are remembered', async () => {
  const res = await post('/songs/search', { text: ' First Song ' }, guest);
  assert.equal(res.status, 200);
  assert.deepEqual(res.json, { ok: true, songs: [song(idOf('found'), 'First Song')] });
  assert.equal(callsTo('/api/token')[0].headers.Authorization, 'Basic ' + Buffer.from('test-id:test-secret').toString('base64'));
  const [search] = callsTo('/v1/search');
  assert.deepEqual(search.params, { q: 'First Song', type: 'track', limit: '5', market: 'US' });
  assert.equal(search.headers.Authorization, 'Bearer token-1');

  assert.deepEqual((await post('/songs/search', { text: 'first song' }, guest)).json, res.json);
  assert.equal(callsTo('/v1/search').length, 1);
});

test('searches that find the login expired at the same time renew it once', async () => {
  const allArrived = Promise.withResolvers();
  answer = async (call) => {
    if (call.headers.Authorization !== 'Bearer token-1') {
      return defaultAnswer(call);
    }
    if (callsTo('/v1/search').length === 3) {
      allArrived.resolve();
    }
    await allArrived.promise;
    return reply({}, 401);
  };
  const results = await Promise.all(['one', 'two', 'three'].map((text) => post('/songs/search', { text }, guest)));
  assert.deepEqual(results.map((res) => res.status), [200, 200, 200]);
  assert.equal(callsTo('/api/token').length, 1);
});

test('an expired login is renewed once, and a login that keeps failing gives up', async () => {
  let expired = true;
  answer = (call) => {
    if (call.path === '/v1/search' && expired) {
      expired = false;
      return reply({}, 401);
    }
    return defaultAnswer(call);
  };
  assert.equal((await post('/songs/search', { text: 'after an hour' }, guest)).status, 200);
  assert.equal(callsTo('/api/token').length, 1);

  answer = () => reply({}, 401);
  spotifyCalls = [];
  assert.equal((await post('/songs/search', { text: 'wrong secret' }, guest)).status, 503);
  assert.equal(spotifyCalls.length, 2);
  answer = defaultAnswer;
  assert.equal((await post('/songs/search', { text: 'wrong secret' }, guest)).status, 200);
});

test('without credentials a search fails, and Spotify is not asked for a login', async () => {
  answer = () => reply({}, 401);
  const saved = process.env.SPOTIFY_CLIENT_SECRET;
  process.env.SPOTIFY_CLIENT_SECRET = '';
  try {
    assert.equal((await post('/songs/search', { text: 'not set up' }, guest)).status, 503);
  } finally {
    process.env.SPOTIFY_CLIENT_SECRET = saved;
  }
  assert.equal(callsTo('/api/token').length, 0);
});

test('unusable searches are refused without asking Spotify', async () => {
  for (const text of [undefined, 7, '', '   ', 'x'.repeat(201)]) {
    assert.equal((await post('/songs/search', { text }, guest)).status, 400, String(text));
  }
  for (const links of [undefined, 'text', [7]]) {
    assert.equal((await post('/songs/find', { links }, guest)).status, 400, String(links));
  }
  assert.deepEqual(spotifyCalls, []);
});

test('searching for a pasted Spotify link finds that song', async () => {
  const res = await post('/songs/search', { text: linkOf('pasted') + '?si=tracking' }, guest);
  assert.deepEqual(res.json.songs, [song(idOf('pasted'), 'Song ' + idOf('pasted'))]);
  assert.equal(callsTo('/v1/search').length, 0);
});

test('song details skip typed songs and songs Spotify no longer has, and are remembered', async () => {
  const links = [linkOf('a'), 'Typed by hand', linkOf('gone'), linkOf('a')];
  const expected = [song(idOf('a'), 'Song ' + idOf('a'))];
  assert.deepEqual((await post('/songs/find', { links }, guest)).json.songs, expected);
  assert.deepEqual((await post('/admin/songs/find', { links }, admin)).json.songs, expected);
  assert.deepEqual(callsTo('/v1/tracks').map((call) => call.params.ids), [idOf('a') + ',' + idOf('gone')]);
});

test('song details are forgotten after 10 minutes', async (t) => {
  const start = Date.now();
  const lookUp = async (minutes) => {
    t.mock.method(Date, 'now', () => start + minutes * 60 * 1000);
    await post('/songs/find', { links: [linkOf('brief')] }, guest);
    return callsTo('/v1/tracks').length;
  };
  assert.equal(await lookUp(0), 1);
  assert.equal(await lookUp(9), 1);
  assert.equal(await lookUp(11), 2);
});

test('a song keeps the link that was picked when Spotify answers with another release', async () => {
  answer = (call) => (call.path === '/v1/tracks' ? reply({ tracks: [track(idOf('other'), 'Same Song')] }) : defaultAnswer(call));
  assert.deepEqual((await post('/songs/find', { links: [linkOf('picked')] }, guest)).json.songs, [song(idOf('picked'), 'Same Song')]);
});

test('more songs than Spotify takes at once are looked up in batches', async () => {
  const links = Array.from({ length: 150 }, (_, i) => linkOf('batch' + String(i).padStart(3, '0')));
  assert.equal((await post('/admin/songs/find', { links }, admin)).json.songs.length, 150);
  assert.deepEqual(callsTo('/v1/tracks').map((call) => call.params.ids.split(',').length), [100, 50]);
});

test('Spotify songs are saved as plain links and typed songs as text, up to five', async () => {
  const rsvp = (songs) => post('/rsvp', { partyId: 'jordan-party', guests: [{ id: 'jordan', attending: true }], songs }, guest);
  const saved = async () => (await post('/rsvp/find', { name: 'Jordan Sample' }, guest)).json.party.songs;

  const picked = [linkOf('kept') + '?si=tracking', 'https://open.spotify.com/intl-de/track/' + idOf('kept'), ' Two\nlines ', ''];
  assert.equal((await rsvp(picked)).status, 200);
  assert.deepEqual(await saved(), [linkOf('kept'), 'Two lines']);

  for (const songs of [['1', '2', '3', '4', '5', '6'], ['x'.repeat(201)], [7], 'September']) {
    assert.equal((await rsvp(songs)).status, 400, JSON.stringify(songs));
  }
  assert.deepEqual(await saved(), [linkOf('kept'), 'Two lines']);
  assert.equal((await rsvp([])).status, 200);
  assert.deepEqual(await saved(), []);
  assert.deepEqual(spotifyCalls, []);
});

test('nothing is asked of Spotify until it says to come back', async (t) => {
  answer = () => reply({ error: { status: 429, reason: 'QUOTA_EXCEEDED' } }, 429, { 'Retry-After': '120' });
  assert.equal((await post('/songs/search', { text: 'over quota' }, guest)).status, 503);
  answer = defaultAnswer;
  spotifyCalls = [];
  assert.equal((await post('/songs/search', { text: 'over quota' }, guest)).status, 503);
  assert.deepEqual(spotifyCalls, []);

  const later = Date.now() + 121 * 1000;
  t.mock.method(Date, 'now', () => later);
  assert.equal((await post('/songs/search', { text: 'over quota' }, guest)).status, 200);
});
