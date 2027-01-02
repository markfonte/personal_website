const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Database = require('better-sqlite3');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wedding-test-'));
const contentFile = path.join(dir, 'content.json');
const guestsFile = path.join(dir, 'guests.json');
const photosDir = path.join(dir, 'photos');
const mapFile = path.join(dir, 'map.json');
process.env.WEDDING_PASSWORD = 'test-password';
process.env.WEDDING_ADMIN_PASSWORD = 'test-admin-password';
process.env.WEDDING_PRIVATE_PASSWORD = 'test-private-password';
process.env.WEDDING_CONTENT_FILE = contentFile;
process.env.WEDDING_GUESTS_FILE = guestsFile;
process.env.WEDDING_PHOTOS_DIR = photosDir;
process.env.WEDDING_MAP_FILE = mapFile;
process.env.DB_PATH = path.join(dir, 'test.sqlite3');

fs.writeFileSync(contentFile, JSON.stringify({
  home: { date: 'Test date' },
  schedule: [
    { title: 'Private event', private: true, rsvp: 'private-event' },
    { title: 'Party' },
    { title: 'Wedding', main: true },
  ],
  faqs: [
    { title: 'When?', details: 'Friday', privateVersion: { details: 'Thursday' } },
    { title: 'Where?', details: 'Here' },
  ],
}));
fs.writeFileSync(guestsFile, JSON.stringify([
  {
    id: 'alex-family',
    guests: [
      { id: 'alex', name: 'Álex Example', aliases: ['Alexandra Example', 'Alex Fonte'] },
      { id: 'sam', name: "Sam O'Example", aliases: 'Samuel Example' },
    ],
  },
  {
    id: 'jordan-party',
    skipNoGifts: true,
    guests: [
      { id: 'jordan', name: 'Jordan Sample' },
      { id: 'jordan-guest', name: 'Taylor Guest' },
    ],
  },
  {
    id: 'anna-party',
    guests: [{ id: 'anna', name: 'Анна Иванова', aliases: [42] }],
  },
  {
    id: 'chris-party',
    guests: [{ id: 'chris', name: 'Chris Shared' }],
  },
  {
    id: 'christine-party',
    guests: [{ id: 'christine', name: 'Christine Other', aliases: ['Chris Shared'] }],
  },
  {
    id: 'pat-party',
    guests: [
      { id: 'pat', name: 'Pat', aliases: ['Patricia', 'Trish Example'] },
      { id: 'pat-partner', name: '' },
    ],
  },
  {
    id: 'patricia-party',
    guests: [{ id: 'patricia', name: 'Patricia Other' }],
  },
]));
fs.mkdirSync(photosDir);
fs.writeFileSync(path.join(photosDir, 'us.jpg'), 'photo bytes');
fs.writeFileSync(path.join(photosDir, 'notes.txt'), 'not a photo');
fs.writeFileSync(path.join(dir, 'secret.jpg'), 'outside the photos folder');
const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'sql', 'create_personal_website.sql'), 'utf8');
new Database(process.env.DB_PATH).exec(schema).close();

const app = require('../app.js');
let server;
let base;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://localhost:${server.address().port}/api/wedding`;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

async function call(method, route, { body, cookie, ip } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (cookie) {
    headers.Cookie = cookie;
  }
  if (ip) {
    headers['X-Forwarded-For'] = ip;
  }
  const res = await fetch(base + route, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const isJson = res.headers.get('content-type')?.includes('json');
  const json = isJson ? await res.json() : null;
  const text = isJson ? null : await res.text();
  return { status: res.status, json, text, headers: res.headers, setCookie: res.headers.get('set-cookie') };
}

async function login() {
  const res = await call('POST', '/login', { body: { password: 'test-password' }, ip: '198.51.100.1' });
  assert.equal(res.status, 200);
  return res.setCookie.split(';')[0];
}

async function adminLogin() {
  const res = await call('POST', '/admin/login', { body: { password: 'test-admin-password' }, ip: '198.51.100.9' });
  assert.equal(res.status, 200);
  return res.setCookie.split(';')[0];
}

function partyOnDisk(partyId) {
  return JSON.parse(fs.readFileSync(guestsFile, 'utf8')).find((party) => party.id === partyId);
}

function jordanResponse(overrides = {}) {
  return {
    partyId: 'jordan-party',
    guests: [
      { id: 'jordan', attending: true, dietary: 'No peanuts' },
      { id: 'jordan-guest', attending: true, dietary: '' },
    ],
    songs: ['September'],
    note: 'Congrats!',
    ...overrides,
  };
}

test('content needs the password', async () => {
  assert.equal((await call('GET', '/content')).status, 401);
  const wrong = await call('POST', '/login', { body: { password: 'nope' }, ip: '198.51.100.2' });
  assert.equal(wrong.status, 401);

  const cookie = await login();
  const content = await call('GET', '/content', { cookie });
  assert.equal(content.status, 200);
  assert.equal(content.json.home.date, 'Test date');
  assert.equal(content.json.rsvpOpen, true);
});

test('guests can type the password with capitals and spaces, but the admin password has to be exact', async () => {
  const statusOf = async (route, password) => (await call('POST', route, { body: { password }, ip: '198.51.100.3' })).status;
  assert.equal(await statusOf('/login', 'Test-Password '), 200);
  assert.equal(await statusOf('/login', ' TEST - PASSWORD'), 200);
  assert.equal(await statusOf('/login', 'Test-Private-Password'), 200);
  assert.equal(await statusOf('/login', 'testpassword'), 401);
  assert.equal(await statusOf('/login', ' '), 401);
  assert.equal(await statusOf('/admin/login', 'Test-Admin-Password'), 401);
  assert.equal(await statusOf('/admin/login', 'test-admin-password '), 401);
});

test('only the private password shows private entries', async () => {
  const titles = (res) => res.json.schedule.map((entry) => entry.title);
  const logIn = (password) => call('POST', '/login', { body: { password }, ip: '198.51.100.20' });
  const content = async (res) => titles(await call('GET', '/content', { cookie: res.setCookie.split(';')[0] }));

  const guest = await logIn('test-password');
  assert.deepEqual(titles(guest), ['Party', 'Wedding']);
  assert.deepEqual(await content(guest), ['Party', 'Wedding']);

  const invited = await logIn('test-private-password');
  assert.deepEqual(titles(invited), ['Private event', 'Party', 'Wedding']);
  assert.deepEqual(await content(invited), ['Private event', 'Party', 'Wedding']);
  const cookie = invited.setCookie.split(';')[0];
  assert.equal((await call('GET', '/session', { cookie })).json.loggedIn, true);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie })).status, 200);
  assert.equal((await call('GET', '/admin/rsvps', { cookie: cookie.replace('wedding_auth', 'wedding_admin') })).status, 401);

  const saved = process.env.WEDDING_PRIVATE_PASSWORD;
  try {
    for (const value of ['', 'test-password', 'test-admin-password']) {
      process.env.WEDDING_PRIVATE_PASSWORD = value;
      assert.equal((await call('GET', '/content', { cookie })).status, 401, value);
      assert.deepEqual(titles(await logIn('test-password')), ['Party', 'Wedding'], value);
    }
    assert.equal((await logIn('test-admin-password')).status, 401);
  } finally {
    process.env.WEDDING_PRIVATE_PASSWORD = saved;
  }
});

test('only the admin page gets the private password, for the link it copies', async () => {
  const body = { password: 'test-password' };
  const guest = await call('POST', '/login', { body, ip: '198.51.100.24' });
  const content = await call('GET', '/content', { cookie: guest.setCookie.split(';')[0] });
  for (const res of [guest, content]) {
    assert.equal(res.status, 200);
    assert.doesNotMatch(JSON.stringify(res.json), /private-?password/i);
  }
  const admin = await call('GET', '/admin/rsvps', { cookie: await adminLogin() });
  assert.equal(admin.json.privatePassword, 'test-private-password');
});

test('only the private password shows the private version of an entry', async () => {
  const logIn = (password) => call('POST', '/login', { body: { password }, ip: '198.51.100.23' });
  const where = { title: 'Where?', details: 'Here' };
  for (const [password, details] of [['test-password', 'Friday'], ['test-private-password', 'Thursday']]) {
    const res = await logIn(password);
    const expected = [{ title: 'When?', details }, where];
    assert.deepEqual(res.json.faqs, expected);
    assert.deepEqual((await call('GET', '/content', { cookie: res.setCookie.split(';')[0] })).json.faqs, expected);
  }
});

test('what a guest last looked at is kept for a year, where the page can read it', async () => {
  const cookie = await login();
  const res = await call('POST', '/seen', { body: { page: 'places-0', item: 'Café; & Bar' }, cookie });
  assert.equal(res.status, 200);
  assert.match(res.setCookie, /^wedding_seen_places-0=Caf%C3%A9%3B%20%26%20Bar; Max-Age=31536000; Path=\/;/);
  assert.doesNotMatch(res.setCookie, /HttpOnly/i);

  assert.equal((await call('POST', '/seen', { body: { page: 'faqs', item: 'Travel' } })).status, 401);
  for (const body of [
    {}, { page: 'faqs' }, { item: 'Travel' }, { page: 'faqs', item: '' }, { page: 'faqs', item: 7 },
    { page: 'faqs', item: 'x'.repeat(201) }, { page: 'a=b; c', item: 'Travel' }, { page: ['faqs'], item: 'Travel' },
  ]) {
    const refused = await call('POST', '/seen', { body, cookie });
    assert.deepEqual([refused.status, refused.setCookie], [400, null], JSON.stringify(body));
  }
});

test('a malformed cookie counts as logged out', async () => {
  const res = await call('GET', '/content', { cookie: 'wedding_auth=%E0%A4%A' });
  assert.equal(res.status, 401);
});

test('the wedding pages know who is logged in as an admin, and a guest login cannot pass as one', async () => {
  const guestCookie = await login();
  const adminCookie = await adminLogin();
  const isAdmin = async (cookie) => (await call('GET', '/content', { cookie })).json.admin;
  assert.equal(await isAdmin(guestCookie), false);
  assert.equal(await isAdmin(`${guestCookie}; ${guestCookie.replace('wedding_auth', 'wedding_admin')}`), false);
  assert.equal(await isAdmin(`${guestCookie}; ${adminCookie}`), true);

  const body = { password: 'test-password' };
  assert.equal((await call('POST', '/login', { body, ip: '198.51.100.1' })).json.admin, false);
  assert.equal((await call('POST', '/login', { body, cookie: adminCookie, ip: '198.51.100.1' })).json.admin, true);
});

test('login lockout only applies to the client that failed', async () => {
  for (let i = 0; i < 10; i++) {
    const res = await call('POST', '/login', { body: { password: 'nope' }, ip: '203.0.113.1' });
    assert.equal(res.status, 401);
  }
  const locked = await call('POST', '/login', { body: { password: 'test-password' }, ip: '203.0.113.1' });
  assert.equal(locked.status, 429);
  const other = await call('POST', '/login', { body: { password: 'test-password' }, ip: '203.0.113.2' });
  assert.equal(other.status, 200);
});

test('a lockout ends after ten minutes, and failures from elsewhere do not end it sooner', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const attempt = async (password, ip) => (await call('POST', '/login', { body: { password }, ip })).status;
  for (let i = 0; i < 10; i++) {
    assert.equal(await attempt('nope', '203.0.113.20'), 401);
  }
  t.mock.timers.tick(9 * 60 * 1000);
  assert.equal(await attempt('nope', '203.0.113.21'), 401);
  assert.equal(await attempt('test-password', '203.0.113.20'), 429);
  t.mock.timers.tick(60 * 1000);
  assert.equal(await attempt('test-password', '203.0.113.20'), 200);
});

test('anyone can ask whether they are logged in', async () => {
  const session = async (cookie) => {
    const res = await call('GET', '/session', { cookie });
    assert.equal(res.status, 200);
    return res.json;
  };
  assert.deepEqual(await session(), { ok: true, loggedIn: false });
  assert.deepEqual(await session('wedding_auth=123.made-up'), { ok: true, loggedIn: false });
  assert.deepEqual(await session(await adminLogin()), { ok: true, loggedIn: false });
  assert.deepEqual(await session(await login()), { ok: true, loggedIn: true });
});

test('RSVP needs the password', async () => {
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' } })).status, 401);
  assert.equal((await call('POST', '/rsvp', { body: jordanResponse() })).status, 401);
});

test('finding a party matches whole names in any alphabet, ignoring case, accents and punctuation', async () => {
  const cookie = await login();
  const found = await call('POST', '/rsvp/find', { body: { name: '  alex   EXAMPLE ' }, cookie });
  assert.equal(found.status, 200);
  assert.deepEqual(found.json.party, {
    id: 'alex-family',
    hasNote: false,
    songs: [],
    guests: [
      { id: 'alex', name: 'Álex Example', attending: null, hasDietary: false, events: {} },
      { id: 'sam', name: "Sam O'Example", attending: null, hasDietary: false, events: {} },
    ],
  });
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'sam oexample' }, cookie })).status, 200);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'анна иванова' }, cookie })).status, 200);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Alex' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Nobody Here' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: {}, cookie })).status, 404);
});

test('a guest can be found by any alias, and the form shows their main name', async () => {
  const cookie = await login();
  for (const alias of ['alexandra example', 'ALEX FONTE']) {
    const found = await call('POST', '/rsvp/find', { body: { name: alias }, cookie });
    assert.equal(found.status, 200, alias);
    assert.equal(found.json.party.id, 'alex-family');
    assert.equal(found.json.party.guests[0].name, 'Álex Example');
    assert.equal(JSON.stringify(found.json).includes('Alexandra'), false);
  }
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Sam Fonte' }, cookie })).status, 404);
});

test('the first guest looked up by name is remembered, until the browser is told to forget them', async () => {
  const cookie = await login();
  const find = (name, cookies = cookie) => call('POST', '/rsvp/find', { body: { name, remember: true }, cookie: cookies });
  const guestFor = async (cookies) => (await call('GET', '/content', { cookie: cookies })).json.guest;
  assert.equal(await guestFor(cookie), null);

  const found = await find('samuel example');
  assert.match(found.setCookie, /^wedding_guest=sam; Max-Age=10368000;.*HttpOnly/);
  assert.equal(found.json.guest.name, "Sam O'Example");
  assert.deepEqual(found.json.guest.party, found.json.party);
  const remembered = cookie + '; ' + found.setCookie.split(';')[0];
  assert.deepEqual(await guestFor(remembered), found.json.guest);

  const other = await find('Jordan Sample', remembered);
  assert.equal(other.json.party.id, 'jordan-party');
  assert.deepEqual(other.json.guest, found.json.guest);
  assert.equal(other.setCookie, null);

  const forgotten = await call('POST', '/rsvp/forget', { cookie: remembered });
  assert.match(forgotten.setCookie, /^wedding_guest=;.*Expires=Thu, 01 Jan 1970/);
});

test('a lookup that does not ask to be remembered, or finds nobody, leaves no cookie', async () => {
  const cookie = await login();
  const lookedUp = await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie });
  assert.equal(lookedUp.setCookie, null);
  assert.equal('guest' in lookedUp.json, false);
  const unknown = await call('POST', '/rsvp/find', { body: { name: 'Nobody Here', remember: true }, cookie });
  assert.equal(unknown.status, 404);
  assert.equal(unknown.setCookie, null);
});

test('a remembered guest who left the list is forgotten, and the next one found takes their place', async () => {
  const cookie = await login() + '; wedding_guest=long-gone';
  assert.equal((await call('GET', '/content', { cookie })).json.guest, null);
  const found = await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample', remember: true }, cookie });
  assert.match(found.setCookie, /^wedding_guest=jordan;/);
});

test('being remembered replaces no password and shows no private events', async () => {
  assert.equal((await call('GET', '/content', { cookie: 'wedding_guest=sam' })).status, 401);
  const logIn = (password) => call('POST', '/login', { body: { password }, cookie: 'wedding_guest=sam', ip: '198.51.100.21' });
  const eventsOf = (res) => Object.keys(res.json.guest.party.guests[0].events);
  assert.deepEqual(eventsOf(await logIn('test-password')), []);
  assert.deepEqual(eventsOf(await logIn('test-private-password')), ['private-event']);
  const res = await call('GET', '/content', { cookie: await login() + '; wedding_guest=sam' });
  assert.deepEqual(eventsOf(res), []);
});

test('a lone alias string counts as one name, and a bad alias entry breaks nothing', async () => {
  const cookie = await login();
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Samuel Example' }, cookie })).status, 200);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 's' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Анна Иванова' }, cookie })).status, 200);
});

test('a name that matches more than one party finds neither', async () => {
  const cookie = await login();
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Chris Shared' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Christine Other' }, cookie })).status, 200);
});

test('middle names are ignored only when nobody has the exact name and one party fits', async () => {
  const cookie = await login();
  const find = async (name) => (await call('POST', '/rsvp/find', { body: { name }, cookie })).json.party?.id;
  const original = fs.readFileSync(guestsFile);
  const names = ['Robin Sample', 'Dana Q. Example', 'Casey Ann Sample', 'Casey Bea Sample', 'Pat'];
  fs.writeFileSync(guestsFile, JSON.stringify(names.map((name) => ({ id: name, guests: [{ id: name, name }] }))));
  try {
    assert.equal(await find('Robin Lee Sample'), 'Robin Sample');
    assert.equal(await find('dana example'), 'Dana Q. Example');
    assert.equal(await find('Casey Ann Sample'), 'Casey Ann Sample');
    assert.equal(await find('Casey Sample'), undefined);
    assert.equal(await find('Robin Lee Example'), undefined);
    assert.equal(await find('Pat Pat'), undefined);
  } finally {
    fs.writeFileSync(guestsFile, original);
  }
});

test('titles and suffixes are ignored, but never stand in for a missing last name', async () => {
  const cookie = await login();
  const find = async (name) => (await call('POST', '/rsvp/find', { body: { name }, cookie })).json.party?.id;
  const original = fs.readFileSync(guestsFile);
  const names = ['Robin Sample', 'Casey Example', 'Casey Example Jr.', 'Drew Sample II', 'Pat'];
  fs.writeFileSync(guestsFile, JSON.stringify(names.map((name) => ({ id: name, guests: [{ id: name, name }] }))));
  try {
    assert.equal(await find('Mr. Robin Sample'), 'Robin Sample');
    assert.equal(await find('Mr. & Mrs. Robin Sample'), 'Robin Sample');
    assert.equal(await find('Mr. and Mrs. Robin Lee Sample'), 'Robin Sample');
    assert.equal(await find('Dr Robin Sample, Jr.'), 'Robin Sample');
    assert.equal(await find('Drew Sample'), 'Drew Sample II');
    assert.equal(await find('Casey Example'), 'Casey Example');
    assert.equal(await find('Casey Example Jr'), 'Casey Example Jr.');
    assert.equal(await find('Mr. Casey Example'), undefined);
    assert.equal(await find('Mr. Pat'), undefined);
    assert.equal(await find('Mrs. Sample'), undefined);
  } finally {
    fs.writeFileSync(guestsFile, original);
  }
});

test('nicknames and other spellings are tried last, and only count when one party fits', async () => {
  const cookie = await login();
  const find = async (name) => (await call('POST', '/rsvp/find', { body: { name }, cookie })).json.party?.id;
  const original = fs.readFileSync(guestsFile);
  const names = ['Matthew Sample', 'Kate Example', 'Alexander Other', 'Alexandra Other', 'Sam Exact', 'Samuel Exact'];
  fs.writeFileSync(guestsFile, JSON.stringify(names.map((name) => ({ id: name, guests: [{ id: name, name }] }))));
  try {
    assert.equal(await find('matt sample'), 'Matthew Sample');
    assert.equal(await find('Mr. Matty Lee Sample'), 'Matthew Sample');
    assert.equal(await find('Kathryn Example'), 'Kate Example');
    assert.equal(await find('Matt Example'), undefined);
    assert.equal(await find('Alex Other'), undefined);
    assert.equal(await find('Xander Other'), 'Alexander Other');
    assert.equal(await find('Samuel Exact'), 'Samuel Exact');
    assert.equal(await find('Sammy Exact'), undefined);
  } finally {
    fs.writeFileSync(guestsFile, original);
  }
});

test('a party can save an RSVP and change it later', async () => {
  const cookie = await login();
  const saved = await call('POST', '/rsvp', { body: jordanResponse(), cookie });
  assert.equal(saved.status, 200);

  let party = (await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie })).json.party;
  assert.deepEqual(party.songs, ['September']);
  assert.equal(party.hasNote, true);
  assert.deepEqual(party.guests, [
    { id: 'jordan', name: 'Jordan Sample', attending: true, hasDietary: true, events: {} },
    { id: 'jordan-guest', name: 'Taylor Guest', attending: true, hasDietary: false, events: {} },
  ]);
  assert.deepEqual(saved.json.party, party);

  const declined = jordanResponse({
    guests: [
      { id: 'jordan', attending: true, dietary: 'No peanuts' },
      { id: 'jordan-guest', attending: false, dietary: 'Vegan' },
    ],
    note: '',
  });
  assert.equal((await call('POST', '/rsvp', { body: declined, cookie })).status, 200);
  party = (await call('POST', '/rsvp/find', { body: { name: 'jordan sample' }, cookie })).json.party;
  assert.deepEqual(party.guests[1], {
    id: 'jordan-guest', name: 'Taylor Guest', attending: false, hasDietary: false, events: {},
  });
});

test('an answer or song left out keeps what is saved, so an old page never undoes a newer RSVP', async () => {
  const cookie = await login();
  const { parties } = await change('add', { guests: [{ name: 'Quinn Solo' }] });
  const { id: partyId, guests: [{ id }] } = partyOf(parties, 'Quinn Solo');
  const save = async (answer, rest) => {
    const { status, json } = await call('POST', '/rsvp', { body: { partyId, guests: [{ id, ...answer }], ...rest }, cookie });
    return status === 200 ? json.party : status;
  };
  assert.equal(await save({}, { note: 'Hi' }), 400);
  await save({ attending: true, dietary: 'Vegan' }, { songs: ['September'] });
  const kept = await save({}, { note: 'Hi' });
  assert.deepEqual(kept.guests[0], { id, name: 'Quinn Solo', attending: true, hasDietary: true, events: {} });
  assert.deepEqual(kept.songs, ['September']);
  assert.equal(kept.hasNote, true);

  assert.deepEqual((await save({}, { songs: [] })).songs, []);
  const declined = await save({ attending: false }, { songs: ['September'] });
  assert.deepEqual([declined.guests[0].attending, declined.guests[0].hasDietary, declined.songs], [false, false, []]);
  assert.equal((await save({ dietary: 'Vegan' })).guests[0].hasDietary, false);

  await change('edit', { guestId: id, attending: null });
  assert.equal(await save({}, { note: 'Again' }), 400);
  await change('remove', { guestId: id });
});

test('song requests are kept while anyone in the party is attending, and dropped once nobody is', async () => {
  const cookie = await login();
  const songsAfter = async (jordan, guest) => {
    const guests = [{ id: 'jordan', attending: jordan }, { id: 'jordan-guest', attending: guest }];
    const saved = await call('POST', '/rsvp', { body: jordanResponse({ guests }), cookie });
    assert.equal(saved.status, 200);
    return saved.json.party.songs;
  };
  assert.deepEqual(await songsAfter(false, true), ['September']);
  assert.deepEqual(await songsAfter(false, false), []);
});

test('an event that asks for its own answer only shows to guests who can see the event', async () => {
  const guest = await login();
  const res = await call('POST', '/login', { body: { password: 'test-private-password' }, ip: '198.51.100.21' });
  const invited = res.setCookie.split(';')[0];
  const admin = await adminLogin();
  const save = async (cookie, attending, events) => {
    const body = { partyId: 'christine-party', guests: [{ id: 'christine', attending, events }] };
    const { status, json } = await call('POST', '/rsvp', { body, cookie });
    return status === 200 ? json.party.guests[0].events : status;
  };
  const adminAnswer = async () => {
    const list = await call('GET', '/admin/rsvps', { cookie: admin });
    assert.deepEqual(list.json.events, [
      { title: 'Private event', private: true, rsvp: 'private-event' },
      { title: 'Wedding', private: false, main: true },
    ]);
    return list.json.parties.find((party) => party.id === 'christine-party').guests[0].events;
  };

  assert.deepEqual(await save(guest, true, { 'private-event': true }), {});
  assert.deepEqual(await adminAnswer(), {});
  assert.deepEqual(await save(invited, true), { 'private-event': null });
  assert.equal(await save(invited, true, { 'private-event': 'yes' }), 400);
  assert.deepEqual(await save(invited, false, { 'private-event': true, other: true }), { 'private-event': true });
  assert.deepEqual(await adminAnswer(), { 'private-event': true });

  assert.deepEqual(await save(guest, true, { 'private-event': false }), {});
  assert.deepEqual(await adminAnswer(), { 'private-event': true });
  const find = (cookie) => call('POST', '/rsvp/find', { body: { name: 'Christine Other' }, cookie });
  assert.deepEqual((await find(guest)).json.party.guests[0].events, {});
  assert.deepEqual((await find(invited)).json.party.guests[0].events, { 'private-event': true });
  assert.deepEqual(await save(invited, true, { 'private-event': false }), { 'private-event': false });

  await change('edit', { guestId: 'christine', attending: null });
  assert.deepEqual(await adminAnswer(), {});
  const db = new Database(process.env.DB_PATH, { readonly: true });
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM rsvp_events').get().count, 0);
});

test('every guest can answer an event that is not private', async () => {
  const original = fs.readFileSync(contentFile);
  fs.writeFileSync(contentFile, JSON.stringify({ schedule: [{ title: 'Party', rsvp: 'party' }] }));
  try {
    const body = { partyId: 'christine-party', guests: [{ id: 'christine', attending: true, events: { party: false } }] };
    const saved = await call('POST', '/rsvp', { body, cookie: await login() });
    assert.deepEqual(saved.json.party.guests[0].events, { party: false });
  } finally {
    fs.writeFileSync(contentFile, original);
  }
  await change('edit', { guestId: 'christine', attending: null });
});

test('guests never see a saved note or dietary needs, and leaving them blank keeps them', async () => {
  const cookie = await login();
  const admin = await adminLogin();
  const send = async (attending, dietary, note) => {
    const body = jordanResponse({
      guests: [{ id: 'jordan', attending, dietary }, { id: 'jordan-guest', attending: false }],
      note,
    });
    const saved = await call('POST', '/rsvp', { body, cookie });
    const found = await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie });
    for (const { json } of [saved, found]) {
      assert.doesNotMatch(JSON.stringify(json), /peanuts|Halal|Congrats|See you/);
    }
    const { parties } = (await call('GET', '/admin/rsvps', { cookie: admin })).json;
    const party = parties.find(({ id }) => id === 'jordan-party');
    return [party.guests[0].dietary, party.note];
  };
  assert.deepEqual(await send(true, 'No peanuts', 'Congrats!'), ['No peanuts', 'Congrats!']);
  assert.deepEqual(await send(true, '', ' '), ['No peanuts', 'Congrats!']);
  assert.deepEqual(await send(true, 'Halal', 'See you there'), ['Halal', 'See you there']);
  assert.deepEqual(await send(false, 'Halal', ''), ['', 'See you there']);
  assert.deepEqual(await send(true, '', ''), ['', 'See you there']);
});

test('invalid RSVPs are rejected without saving anything', async () => {
  const cookie = await login();
  const before = (await call('POST', '/rsvp/find', { body: { name: 'Alex Example' }, cookie })).json.party;
  const alex = (attending, extra = {}) => ({ id: 'alex', attending, ...extra });
  const sam = { id: 'sam', attending: true };
  const invalid = [
    { partyId: 'no-such-party', guests: [alex(true), sam] },
    { partyId: 'alex-family', guests: [alex(true)] },
    { partyId: 'alex-family', guests: [alex(true), alex(true)] },
    { partyId: 'alex-family', guests: [alex('yes'), sam] },
    { partyId: 'alex-family', guests: [alex(true), { id: 'jordan', attending: true }] },
    { partyId: 'alex-family', guests: [alex(true, { dietary: 7 }), sam] },
    { partyId: 'alex-family', guests: [alex(true), sam], note: 'x'.repeat(1001) },
  ];
  for (const body of invalid) {
    assert.equal((await call('POST', '/rsvp', { body, cookie })).status, 400, JSON.stringify(body));
  }
  const after = (await call('POST', '/rsvp/find', { body: { name: 'Alex Example' }, cookie })).json.party;
  assert.deepEqual(after, before);
});

test('RSVP stays closed until the guest list exists', async () => {
  const cookie = await login();
  fs.renameSync(guestsFile, guestsFile + '.hidden');
  try {
    assert.equal((await call('GET', '/content', { cookie })).json.rsvpOpen, false);
    assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie })).status, 404);
  } finally {
    fs.renameSync(guestsFile + '.hidden', guestsFile);
  }
});

// Looks up a guest in a new browser, and returns a way to get or send roses from it.
async function roseSender(name) {
  const cookies = new Map([(await login()).split('=')]);
  const send = async (method, route, body) => {
    const cookie = [...cookies].map((pair) => pair.join('=')).join('; ');
    const res = await call(method, route, { body, cookie });
    res.headers.getSetCookie().forEach((line) => cookies.set(...line.split(';')[0].split('=')));
    return res;
  };
  const find = (guest) => send('POST', '/rsvp/find', { name: guest, remember: true });
  await find(name);
  return {
    cookies,
    find,
    forget: () => send('POST', '/rsvp/forget'),
    standings: async () => (await send('GET', '/roses')).json,
    give: async (count, named) => (await send('POST', '/roses', { count, named })).json,
  };
}

function clearRoses() {
  const db = new Database(process.env.DB_PATH);
  db.exec('DELETE FROM rose_senders');
  db.close();
}

function savedRoses() {
  const db = new Database(process.env.DB_PATH, { readonly: true });
  const rows = db.prepare('SELECT guestid, roses FROM rose_senders ORDER BY roses').all();
  db.close();
  return rows;
}

test('roses need the password, and a sensible count', async () => {
  clearRoses();
  assert.equal((await call('GET', '/roses')).status, 401);
  assert.equal((await call('POST', '/roses', { body: { count: 1 } })).status, 401);
  const cookie = await login();
  const invalid = [
    undefined, {}, { named: true }, { count: -1 }, { count: 1.5 }, { count: 501 }, { count: '1' },
    { count: 1, named: 'yes' }, { count: 1, named: null },
  ];
  for (const body of invalid) {
    assert.equal((await call('POST', '/roses', { body, cookie })).status, 400, JSON.stringify(body));
  }
  assert.deepEqual(savedRoses(), []);
});

test('roses add up, and anonymous ones are combined without saying who sent them, even in the database', async () => {
  clearRoses();
  const alex = await roseSender('Alex Example');
  const jordan = await roseSender('Jordan Sample');
  assert.deepEqual(await alex.standings(), { ok: true, total: 0, mine: 0, named: false, leaders: [] });
  await alex.give(3);
  await alex.give(4);
  const standings = await jordan.give(5);
  assert.deepEqual(standings, {
    ok: true, total: 12, mine: 5, named: false, leaders: [{ name: null, roses: 12, mine: false }],
  });
  assert.equal((await alex.standings()).mine, 7);
  assert.deepEqual(savedRoses(), [{ guestid: null, roses: 5 }, { guestid: null, roses: 7 }]);
});

test('adding a name moves earlier roses to it, and taking it off makes them all anonymous again', async () => {
  clearRoses();
  const alex = await roseSender('Alex Example');
  const jordan = await roseSender('Jordan Sample');
  await alex.give(10);
  await jordan.give(4);
  assert.deepEqual(await alex.give(0, true), {
    ok: true, total: 14, mine: 10, named: true,
    leaders: [{ name: 'Álex Example', roses: 10, mine: true }, { name: null, roses: 4, mine: false }],
  });
  assert.deepEqual((await jordan.standings()).leaders.map((leader) => leader.mine), [false, false]);
  assert.equal((await alex.give(1)).leaders[0].roses, 11);
  const hidden = await alex.give(0, false);
  assert.equal(hidden.named, false);
  assert.equal(hidden.mine, 11);
  assert.deepEqual(hidden.leaders, [{ name: null, roses: 15, mine: false }]);
});

test('showing or hiding a name covers every device, and looking a guest up never reveals anonymous roses', async () => {
  clearRoses();
  const phone = await roseSender('Alex Example');
  const laptop = await roseSender('Alex Example');
  const seenOn = async (device) => {
    const { mine, named, leaders } = await device.standings();
    return { mine, named, leaders: leaders.map(({ name, roses }) => [name, roses]) };
  };
  await phone.give(10);
  assert.deepEqual(await seenOn(laptop), { mine: 0, named: false, leaders: [[null, 10]] });

  await laptop.give(5);
  await phone.give(0, true);
  assert.deepEqual(await seenOn(laptop), { mine: 15, named: true, leaders: [['Álex Example', 10], [null, 5]] });
  await laptop.give(1);
  assert.deepEqual(await seenOn(phone), { mine: 16, named: true, leaders: [['Álex Example', 16]] });

  await laptop.give(0, false);
  assert.deepEqual(await seenOn(phone), { mine: 10, named: false, leaders: [[null, 16]] });
  await phone.give(1);
  assert.deepEqual(await seenOn(phone), { mine: 11, named: false, leaders: [[null, 17]] });
});

test('whoever uses the browser next starts with no roses, and never sends any as the last guest', async () => {
  clearRoses();
  const browser = await roseSender('Alex Example');
  await browser.give(10, true);
  await browser.find('Jordan Sample');
  assert.equal((await browser.standings()).mine, 10);

  await browser.forget();
  // Sent just before, but arriving after.
  await browser.give(1, true);
  await browser.find('Jordan Sample');
  const fresh = await browser.standings();
  assert.equal(fresh.mine, 0);
  assert.equal(fresh.named, false);
  const leaders = (await browser.give(2, true)).leaders.map(({ name, roses }) => [name, roses]);
  assert.deepEqual(leaders, [['Álex Example', 10], ['Jordan Sample', 2], [null, 1]]);

  // A guest cookie can end before the roses one does.
  browser.cookies.delete('wedding_guest');
  await browser.find('Taylor Guest');
  assert.equal((await browser.standings()).mine, 0);
});

test('roses from a guest who left the list count as anonymous', async () => {
  clearRoses();
  const db = new Database(process.env.DB_PATH);
  db.exec("INSERT INTO rose_senders (senderid, guestid, roses) VALUES ('gone', 'long-gone', 5), ('unnamed', NULL, 2)");
  db.close();
  const alex = await roseSender('Alex Example');
  assert.deepEqual((await alex.standings()).leaders, [{ name: null, roses: 7, mine: false }]);
});

test('without a remembered guest, roses are anonymous even if a name is asked for', async () => {
  clearRoses();
  const alex = await roseSender('Alex Example');
  await alex.give(2, true);
  alex.cookies.set('wedding_guest', 'long-gone');
  const standings = await alex.give(1, true);
  assert.equal(standings.named, false);
  assert.deepEqual(standings.leaders, [{ name: null, roses: 3, mine: false }]);
});

test('photos need the password', async () => {
  assert.equal((await call('GET', '/photos/us.jpg')).status, 401);
});

test('photos are served from the photos folder, and only found photos are cached', async () => {
  const cookie = await login();
  const photo = await call('GET', '/photos/us.jpg', { cookie });
  assert.equal(photo.status, 200);
  assert.equal(photo.headers.get('content-type'), 'image/jpeg');
  assert.equal(photo.headers.get('cache-control'), 'private, max-age=86400');
  assert.equal(photo.text, 'photo bytes');

  const missing = await call('GET', '/photos/missing.jpg', { cookie });
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), 'no-store');
});

test('only image file names inside the photos folder are served', async () => {
  const cookie = await login();
  for (const file of ['..%2Fsecret.jpg', 'notes.txt']) {
    assert.equal((await call('GET', '/photos/' + file, { cookie })).status, 404, file);
  }
});

test('the map needs the password, and browsers check for a newer one', async () => {
  const cookie = await login();
  assert.equal((await call('GET', '/map', { cookie })).status, 404);

  fs.writeFileSync(mapFile, '{"type":"FeatureCollection"}');
  assert.equal((await call('GET', '/map')).status, 401);
  const map = await call('GET', '/map', { cookie });
  assert.equal(map.status, 200);
  assert.equal(map.headers.get('cache-control'), 'private, no-cache');
  assert.deepEqual(map.json, { type: 'FeatureCollection' });
});

test('the admin list needs the admin password, and nothing a guest has opens it', async () => {
  assert.equal((await call('GET', '/admin/rsvps')).status, 401);

  const guestCookie = await login();
  assert.equal((await call('GET', '/admin/rsvps', { cookie: guestCookie })).status, 401);
  const guestToken = guestCookie.slice(guestCookie.indexOf('=') + 1);
  assert.equal((await call('GET', '/admin/rsvps', { cookie: 'wedding_admin=' + guestToken })).status, 401);
  const guestPassword = await call('POST', '/admin/login', { body: { password: 'test-password' }, ip: '198.51.100.10' });
  assert.equal(guestPassword.status, 401);

  const res = await call('POST', '/admin/login', { body: { password: 'test-admin-password' }, ip: '198.51.100.9' });
  assert.equal(res.status, 200);
  assert.match(res.setCookie, /^wedding_admin=.*Max-Age=31536000;.*SameSite=Strict/);
  assert.equal(res.json.parties.length, 7);
  const adminCookie = res.setCookie.split(';')[0];
  assert.equal((await call('GET', '/admin/rsvps', { cookie: adminCookie })).status, 200);
  assert.equal((await call('GET', '/content', { cookie: adminCookie })).status, 401);
});

test('the admin list is off when its password is unset or the same as the guest password', async () => {
  const adminCookie = await adminLogin();
  const saved = process.env.WEDDING_ADMIN_PASSWORD;
  try {
    for (const value of ['', 'test-password']) {
      process.env.WEDDING_ADMIN_PASSWORD = value;
      assert.equal((await call('GET', '/admin/rsvps', { cookie: adminCookie })).status, 401, value);
      const res = await call('POST', '/admin/login', { body: { password: value }, ip: '198.51.100.11' });
      assert.equal(res.status, 401, value);
    }
  } finally {
    process.env.WEDDING_ADMIN_PASSWORD = saved;
  }
  assert.equal((await call('GET', '/admin/rsvps', { cookie: adminCookie })).status, 200);
});

test('the admin list shows every party, its answers and when they came in', async () => {
  const cookie = await login();
  const anna = { partyId: 'anna-party', guests: [{ id: 'anna', attending: true, dietary: 'Vegetarian' }], songs: ['Kalinka'] };
  assert.equal((await call('POST', '/rsvp', { body: anna, cookie })).status, 200);

  const res = await call('GET', '/admin/rsvps', { cookie: await adminLogin() });
  assert.equal(res.status, 200);
  assert.deepEqual(res.json.parties.map((party) => party.id),
    ['alex-family', 'jordan-party', 'anna-party', 'chris-party', 'christine-party', 'pat-party', 'patricia-party']);
  const party = res.json.parties.find((item) => item.id === 'anna-party');
  assert.match(party.updated, /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  assert.equal(party.guests[0].updated, party.updated);
  assert.deepEqual({ ...party, updated: 'checked above' }, {
    id: 'anna-party',
    note: '',
    songs: ['Kalinka'],
    updated: 'checked above',
    guests: [{ id: 'anna', name: 'Анна Иванова', attending: true, dietary: 'Vegetarian', events: {}, aliases: [], updated: party.updated, needsName: false }],
  });
  const waiting = res.json.parties.find((item) => item.id === 'chris-party');
  assert.equal(waiting.updated, null);
  assert.equal(waiting.guests[0].attending, null);
});

test('admin and guest logins are locked out separately', async () => {
  for (let i = 0; i < 10; i++) {
    const res = await call('POST', '/admin/login', { body: { password: 'nope' }, ip: '203.0.113.9' });
    assert.equal(res.status, 401);
  }
  const locked = await call('POST', '/admin/login', { body: { password: 'test-admin-password' }, ip: '203.0.113.9' });
  assert.equal(locked.status, 429);
  const guest = await call('POST', '/login', { body: { password: 'test-password' }, ip: '203.0.113.9' });
  assert.equal(guest.status, 200);
});

test('a guest the list knows only by a first name cannot be found yet', async () => {
  const cookie = await login();
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Pat' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'pat ' }, cookie })).status, 404);
});

test('a guest listed without a name comes back with an empty one, and the others can still be found', async () => {
  const original = fs.readFileSync(guestsFile);
  fs.writeFileSync(guestsFile, JSON.stringify([{ id: 'robin', guests: [{ id: 'partner' }, { id: 'robin', name: 'Robin Sample' }] }]));
  try {
    const found = await call('POST', '/rsvp/find', { body: { name: 'Robin Sample' }, cookie: await login() });
    assert.equal(found.json.party.guests[0].name, '');
    const list = await call('GET', '/admin/rsvps', { cookie: await adminLogin() });
    assert.equal(list.json.parties[0].guests[0].name, '');
    assert.equal(list.json.parties[0].guests[0].needsName, true);
  } finally {
    fs.writeFileSync(guestsFile, original);
  }
});

test('the admin list marks guests who still need a full name', async () => {
  const parties = (await call('GET', '/admin/rsvps', { cookie: await adminLogin() })).json.parties;
  const needsName = parties.flatMap((party) => party.guests).filter((guest) => guest.needsName).map((guest) => guest.id);
  assert.deepEqual(needsName, ['pat', 'pat-partner']);
});

test('changing the guest list needs the admin password', async () => {
  const before = fs.readFileSync(guestsFile, 'utf8');
  const guestCookie = await login();
  for (const [action, body] of [
    ['add', { guests: [{ name: 'New Person' }] }],
    ['edit', { guestId: 'pat', name: 'Pat Example' }],
    ['remove', { guestId: 'pat' }],
  ]) {
    assert.equal((await call('POST', '/admin/guests/' + action, { body })).status, 401, action);
    assert.equal((await call('POST', '/admin/guests/' + action, { body, cookie: guestCookie })).status, 401, action);
  }
  assert.equal(fs.readFileSync(guestsFile, 'utf8'), before);
});

test('an invalid change to a guest is refused, and says which name another party has', async () => {
  const before = fs.readFileSync(guestsFile, 'utf8');
  const cases = [
    [{ guestId: 'pat', name: '   ' }, 400],
    [{ guestId: 'pat', name: '!?' }, 400],
    [{ guestId: 'pat', name: 'Pat ' + 'x'.repeat(100) }, 400],
    [{ guestId: 'pat', name: 42 }, 400],
    [{ guestId: 'pat', aliases: 'Patty Example' }, 400],
    [{ guestId: 'pat', aliases: [42] }, 400],
    [{ guestId: 'pat', attending: 'yes' }, 400],
    [{ guestId: 'pat', attending: true, dietary: 'x'.repeat(301) }, 400],
    [{ guestId: 'nobody', name: 'Pat Example' }, 404],
    [{ name: 'Pat Example' }, 404],
    [{ guestId: 'pat', partyId: 'no-such-party' }, 404],
    [{ guestId: 'pat', name: 'jordan sample' }, 409, 'jordan sample'],
    [{ guestId: 'pat', name: 'Alexandra Example' }, 409, 'Alexandra Example'],
    [{ guestId: 'pat', aliases: ['Patty Example', 'Jordan Sample'] }, 409, 'Jordan Sample'],
  ];
  const cookie = await adminLogin();
  for (const [body, status, name] of cases) {
    const res = await call('POST', '/admin/guests/edit', { body, cookie });
    assert.equal(res.status, status, JSON.stringify(body));
    assert.equal(res.json.name, name, JSON.stringify(body));
  }
  assert.equal(fs.readFileSync(guestsFile, 'utf8'), before);
});

test('a filled-in name is saved to the guest list, and the guest can then RSVP', async () => {
  const res = await call('POST', '/admin/guests/edit', {
    body: { guestId: 'pat-partner', name: '  Robin Example ' },
    cookie: await adminLogin(),
  });
  assert.equal(res.status, 200);
  const party = res.json.parties.find((item) => item.id === 'pat-party');
  assert.deepEqual(party.guests.map(({ name, needsName }) => ({ name, needsName })), [
    { name: 'Pat', needsName: true },
    { name: 'Robin Example', needsName: false },
  ]);

  assert.deepEqual(partyOnDisk('pat-party'), {
    id: 'pat-party',
    guests: [
      { id: 'pat', name: 'Pat', aliases: ['Patricia', 'Trish Example'] },
      { id: 'pat-partner', name: 'Robin Example' },
    ],
  });
  assert.equal(fs.statSync(guestsFile).mode & 0o777, 0o600);
  assert.equal(fs.existsSync(guestsFile + '.tmp'), false);

  const found = await call('POST', '/rsvp/find', { body: { name: 'robin example' }, cookie: await login() });
  assert.equal(found.status, 200);
  assert.equal(found.json.party.id, 'pat-party');
});

test('a filled-in last name also completes the guest\'s other first names, which must not clash either', async () => {
  const cookie = await adminLogin();
  const clash = await call('POST', '/admin/guests/edit', { body: { guestId: 'pat', name: 'Pat Other' }, cookie });
  assert.equal(clash.status, 409);
  assert.equal(partyOnDisk('pat-party').guests[0].name, 'Pat');

  const res = await call('POST', '/admin/guests/edit', { body: { guestId: 'pat', name: 'Pat Example' }, cookie });
  assert.equal(res.status, 200);
  assert.deepEqual(partyOnDisk('pat-party').guests[0], {
    id: 'pat',
    name: 'Pat Example',
    aliases: ['Patricia Example', 'Trish Example'],
  });
  const guest = await login();
  for (const name of ['Pat Example', 'Patricia Example', 'Trish Example']) {
    const found = await call('POST', '/rsvp/find', { body: { name }, cookie: guest });
    assert.equal(found.status, 200, name);
    assert.equal(found.json.party.id, 'pat-party', name);
  }
});

async function change(action, body, status = 200) {
  const res = await call('POST', '/admin/guests/' + action, { body, cookie: await adminLogin() });
  assert.equal(res.status, status, JSON.stringify(body));
  return res.json;
}

function partyOf(parties, guestName) {
  return parties.find((party) => party.guests.some((guest) => guest.name === guestName));
}

test('a new party can be added with nicknames, and its guests can RSVP', async () => {
  const { parties } = await change('add', {
    guests: [
      { name: ' Casey New ', aliases: ['Cass', 'Cassandra Old', ' ', 'Cass New'] },
      { name: 'Drew' },
    ],
  });
  const party = parties.at(-1);
  assert.deepEqual(party.guests.map(({ name, aliases, needsName }) => ({ name, aliases, needsName })), [
    { name: 'Casey New', aliases: ['Cass New', 'Cassandra Old'], needsName: false },
    { name: 'Drew', aliases: [], needsName: true },
  ]);
  assert.match(party.id, /^casey-new-party-[0-9a-f]{6}$/);
  const found = await call('POST', '/rsvp/find', { body: { name: 'cass new' }, cookie: await login() });
  assert.equal(found.json.party.id, party.id);
  assert.equal(JSON.stringify(found.json).includes('Cassandra'), false);
});

test('guests can be added to a party that has already answered', async () => {
  const { parties } = await change('add', { partyId: 'anna-party', guests: [{ name: 'Boris Ivanov' }] });
  const party = parties.find((item) => item.id === 'anna-party');
  assert.deepEqual(party.guests.map(({ name, attending }) => ({ name, attending })), [
    { name: 'Анна Иванова', attending: true },
    { name: 'Boris Ivanov', attending: null },
  ]);
});

test('a guest can be added with an answer', async () => {
  const { parties } = await change('add', {
    guests: [
      { name: 'Vera Early', attending: true, dietary: ' Vegan ' },
      { name: 'Walt Early', attending: false, dietary: 'ignored' },
      { name: 'Xena Early', attending: null },
    ],
  });
  const party = partyOf(parties, 'Vera Early');
  assert.deepEqual(party.guests.map(({ attending, dietary }) => ({ attending, dietary })), [
    { attending: true, dietary: 'Vegan' },
    { attending: false, dietary: '' },
    { attending: null, dietary: '' },
  ]);
});

test('an invalid new party is refused', async () => {
  const before = fs.readFileSync(guestsFile, 'utf8');
  await change('add', {}, 400);
  await change('add', { guests: [] }, 400);
  await change('add', { guests: [{ name: 'Good Name' }, { name: ' ' }] }, 400);
  await change('add', { guests: [null] }, 400);
  await change('add', { guests: [{ name: 'Good Name', attending: 'yes' }] }, 400);
  await change('add', { guests: [{ name: 'Good Name', attending: true, dietary: 'x'.repeat(301) }] }, 400);
  await change('add', { guests: [{}] }, 400);
  await change('add', { guests: Array(21).fill({ name: 'Too Many' }) }, 400);
  await change('add', { partyId: 'no-such-party', guests: [{ name: 'Good Name' }] }, 404);
  const taken = await change('add', { guests: [{ name: 'Good Name', aliases: ['Jordan Sample'] }] }, 409);
  assert.equal(taken.name, 'Jordan Sample');
  assert.equal(fs.readFileSync(guestsFile, 'utf8'), before);
});

test('two parties can each have a guest known only by the same first name', async () => {
  const { parties } = await change('add', { guests: [{ name: 'Drew' }] });
  assert.equal(parties.flatMap((party) => party.guests).filter((guest) => guest.name === 'Drew').length, 2);
});

test('nicknames can be replaced or cleared, and get the last name when they are only a first name', async () => {
  let { parties } = await change('edit', { guestId: 'sam', aliases: ['Sammy', 'Samuel Example'] });
  assert.deepEqual(partyOnDisk('alex-family').guests[1].aliases, ['Sammy O\'Example', 'Samuel Example']);
  assert.deepEqual(partyOf(parties, "Sam O'Example").guests[1].aliases, ['Sammy O\'Example', 'Samuel Example']);
  ({ parties } = await change('edit', { guestId: 'sam', aliases: [] }));
  assert.deepEqual(partyOnDisk('alex-family').guests[1], { id: 'sam', name: "Sam O'Example" });
});

test('an answer can be set, changed and cleared for a guest, without touching the rest of their party', async () => {
  const answers = ({ parties }) => partyOf(parties, "Sam O'Example").guests.map(({ attending, dietary }) => ({ attending, dietary }));
  const none = { attending: null, dietary: '' };
  assert.deepEqual(answers(await change('edit', { guestId: 'sam', attending: true, dietary: ' Vegan ' })),
    [none, { attending: true, dietary: 'Vegan' }]);
  assert.deepEqual(answers(await change('edit', { guestId: 'sam', dietary: 'Halal' })), [none, { attending: true, dietary: 'Halal' }]);
  assert.deepEqual(answers(await change('edit', { guestId: 'sam', attending: true })), [none, { attending: true, dietary: 'Halal' }]);
  assert.deepEqual(answers(await change('edit', { guestId: 'sam', aliases: [] })), [none, { attending: true, dietary: 'Halal' }]);
  assert.deepEqual(answers(await change('edit', { guestId: 'sam', attending: false })), [none, { attending: false, dietary: '' }]);
  const cleared = await change('edit', { guestId: 'sam', attending: null });
  assert.deepEqual(answers(cleared), [none, none]);
  assert.equal(partyOf(cleared.parties, "Sam O'Example").guests[1].updated, null);
});

test('the admin page can set, change and clear answers to other events, once a guest has a main answer', async () => {
  const save = async (body, status) => {
    const { parties } = await change('edit', { guestId: 'sam', ...body }, status);
    return parties && partyOf(parties, "Sam O'Example").guests[1];
  };
  await save({ events: { 'private-event': true } }, 400);
  await save({ attending: null, events: { 'private-event': true } }, 400);
  await save({ attending: true, events: { 'no-such-event': true } }, 400);
  await save({ attending: true, events: { 'private-event': 'yes' } }, 400);
  await save({ attending: true, events: 'private-event' }, 400);

  let sam = await save({ attending: false, events: { 'private-event': true } });
  assert.deepEqual([sam.attending, sam.events], [false, { 'private-event': true }]);
  sam = await save({ events: { 'private-event': false } });
  assert.deepEqual([sam.attending, sam.events], [false, { 'private-event': false }]);
  sam = await save({ attending: true });
  assert.deepEqual([sam.attending, sam.events], [true, { 'private-event': false }]);
  assert.deepEqual((await save({ events: { 'private-event': null } })).events, {});

  await save({ events: { 'private-event': true } });
  assert.deepEqual((await save({ attending: null })).events, {});

  const { parties } = await change('add', { guests: [{ name: 'New Drinker', attending: false, events: { 'private-event': true } }] });
  const { guests: [added] } = partyOf(parties, 'New Drinker');
  assert.deepEqual(added.events, { 'private-event': true });
  await change('add', { guests: [{ name: 'Other Drinker', events: { 'private-event': true } }] }, 400);
  await change('remove', { guestId: added.id });
});

test('renaming a guest keeps their answer', async () => {
  await call('POST', '/rsvp', { body: jordanResponse(), cookie: await login() });
  const { parties } = await change('edit', { guestId: 'jordan-guest', name: 'Taylor Renamed' });
  const guest = parties.find((party) => party.id === 'jordan-party').guests[1];
  assert.equal(guest.name, 'Taylor Renamed');
  assert.equal(guest.attending, true);
  assert.deepEqual(partyOnDisk('jordan-party').guests[1], { id: 'jordan-guest', name: 'Taylor Renamed' });
});

test('a party that skips the no-gifts checkbox still does after a change on the admin page', async () => {
  await change('edit', { guestId: 'jordan', name: 'Jordan Sample' });
  const found = await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie: await login() });
  assert.equal(found.json.party.skipNoGifts, true);
});

test('setting one answer leaves the time of the others in the party alone', async () => {
  const db = new Database(process.env.DB_PATH);
  db.prepare("UPDATE rsvp_guests SET updated = '2026-01-02 03:04:05' WHERE partyid = 'jordan-party'").run();
  const { parties } = await change('edit', { guestId: 'jordan', attending: true });
  const [jordan, taylor] = parties.find((party) => party.id === 'jordan-party').guests;
  assert.notEqual(jordan.updated, '2026-01-02 03:04:05');
  assert.equal(taylor.updated, '2026-01-02 03:04:05');
});

test('a guest who moves to their own party keeps their answer, and the note stays with the old party', async () => {
  const { parties } = await change('edit', { guestId: 'jordan-guest', partyId: null });
  const moved = partyOf(parties, 'Taylor Renamed');
  assert.match(moved.id, /^taylor-renamed-party-/);
  assert.equal(moved.guests.length, 1);
  assert.equal(moved.guests[0].attending, true);
  assert.equal(moved.guests[0].updated, '2026-01-02 03:04:05');
  assert.equal(moved.note, '');
  const left = parties.find((party) => party.id === 'jordan-party');
  assert.deepEqual(left.guests.map((guest) => guest.id), ['jordan']);
  assert.equal(left.note, 'Congrats!');
  assert.deepEqual(left.songs, ['September']);
});

test('when the last guest moves, the note and song go along and the old party is gone', async () => {
  const { parties } = await change('edit', { guestId: 'jordan', partyId: 'anna-party' });
  assert.equal(parties.some((party) => party.id === 'jordan-party'), false);
  const party = parties.find((item) => item.id === 'anna-party');
  assert.deepEqual(party.guests.map(({ name, attending }) => ({ name, attending })), [
    { name: 'Анна Иванова', attending: true },
    { name: 'Boris Ivanov', attending: null },
    { name: 'Jordan Sample', attending: true },
  ]);
  assert.equal(new Database(process.env.DB_PATH, { readonly: true })
    .prepare("SELECT COUNT(*) AS count FROM rsvp_parties WHERE partyid = 'jordan-party'").get().count, 0);
  assert.deepEqual(party.songs, ['Kalinka', 'September']);
  assert.equal(party.note, 'Congrats!');
});

test('joining two parties keeps up to five whole songs, without repeats, so the party can still RSVP', async () => {
  const cookie = await login();
  const link = (letter) => 'https://open.spotify.com/track/' + letter.repeat(22);
  const respond = (party, songs) => call('POST', '/rsvp', {
    cookie, body: { partyId: party.id, guests: party.guests.map(({ id }) => ({ id, attending: true })), songs },
  });
  const casey = partyOf((await change('add', { guests: [{ name: 'Casey Melody' }] })).parties, 'Casey Melody');
  const riley = partyOf((await change('add', { guests: [{ name: 'Riley Rhythm' }] })).parties, 'Riley Rhythm');
  assert.equal((await respond(casey, ['a', 'b', 'c'].map(link))).status, 200);
  assert.equal((await respond(riley, ['c', 'd', 'e', 'f'].map(link))).status, 200);

  const { parties } = await change('edit', { guestId: riley.guests[0].id, partyId: casey.id });
  const joined = partyOf(parties, 'Riley Rhythm');
  assert.deepEqual(joined.songs, ['a', 'b', 'c', 'd', 'e'].map(link));
  assert.equal((await respond(joined, joined.songs)).status, 200);

  for (const guest of joined.guests) {
    await change('remove', { guestId: guest.id });
  }
});

test('a guest cannot move away from a party that shares one of their names', async () => {
  await change('edit', { guestId: 'sam', aliases: ['Alex Example'] });
  const taken = await change('edit', { guestId: 'sam', partyId: null }, 409);
  assert.equal(taken.name, 'Alex Example');
  assert.equal(partyOnDisk('alex-family').guests.length, 2);
});

test('a removed guest is gone from the list with their answer, and the rest of the party stays', async () => {
  const { parties } = await change('remove', { guestId: 'anna' });
  const party = parties.find((item) => item.id === 'anna-party');
  assert.deepEqual(party.guests.map((guest) => guest.name), ['Boris Ivanov', 'Jordan Sample']);
  assert.equal(new Database(process.env.DB_PATH, { readonly: true })
    .prepare("SELECT COUNT(*) AS count FROM rsvp_guests WHERE guestid = 'anna'").get().count, 0);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Анна Иванова' }, cookie: await login() })).status, 404);
  await change('remove', { guestId: 'anna' }, 404);
});

test('removing the last guest removes the party and its answers', async () => {
  const boris = partyOnDisk('anna-party').guests.find((guest) => guest.name === 'Boris Ivanov');
  await change('remove', { guestId: boris.id });
  const { parties } = await change('remove', { guestId: 'jordan' });
  assert.equal(parties.some((party) => party.id === 'anna-party'), false);
  const db = new Database(process.env.DB_PATH, { readonly: true });
  for (const table of ['rsvp_parties', 'rsvp_guests']) {
    assert.equal(db.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE partyid = 'anna-party'`).get().count, 0, table);
  }
});

test('answers stay as they were when the guest list cannot be saved', async () => {
  await change('edit', { guestId: 'sam', attending: true });
  const before = (await call('GET', '/admin/rsvps', { cookie: await adminLogin() })).json.parties;
  const db = new Database(process.env.DB_PATH, { readonly: true });
  const countAnswers = () => db.prepare('SELECT COUNT(*) AS count FROM rsvp_guests').get().count;
  const count = countAnswers();
  fs.mkdirSync(guestsFile + '.tmp');
  try {
    await change('edit', { guestId: 'sam', attending: false }, 500);
    await change('remove', { guestId: 'sam' }, 500);
    await change('add', { guests: [{ name: 'Yara Unsaved', attending: true }] }, 500);
  } finally {
    fs.rmSync(guestsFile + '.tmp', { recursive: true });
  }
  const after = (await call('GET', '/admin/rsvps', { cookie: await adminLogin() })).json.parties;
  assert.deepEqual(after, before);
  assert.equal(countAnswers(), count);
});
