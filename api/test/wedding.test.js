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
process.env.WEDDING_PASSWORD = 'test-password';
process.env.WEDDING_ADMIN_PASSWORD = 'test-admin-password';
process.env.WEDDING_CONTENT_FILE = contentFile;
process.env.WEDDING_GUESTS_FILE = guestsFile;
process.env.WEDDING_PHOTOS_DIR = photosDir;
process.env.DB_PATH = path.join(dir, 'test.sqlite3');

fs.writeFileSync(contentFile, JSON.stringify({ home: { date: 'Test date' } }));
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
    guests: [
      { id: 'jordan', name: 'Jordan Sample' },
      { id: 'jordan-guest', plusOne: true },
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
      { id: 'jordan-guest', attending: true, name: 'Taylor Guest', dietary: '' },
    ],
    song: 'September',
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

test('a malformed cookie counts as logged out', async () => {
  const res = await call('GET', '/content', { cookie: 'wedding_auth=%E0%A4%A' });
  assert.equal(res.status, 401);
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
    responded: false,
    note: '',
    song: '',
    guests: [
      { id: 'alex', name: 'Álex Example', plusOne: false, attending: null, dietary: '' },
      { id: 'sam', name: "Sam O'Example", plusOne: false, attending: null, dietary: '' },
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
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Alexandra Fonte' }, cookie })).status, 404);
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

test('a party can save an RSVP and change it later', async () => {
  const cookie = await login();
  assert.equal((await call('POST', '/rsvp', { body: jordanResponse(), cookie })).status, 200);

  let party = (await call('POST', '/rsvp/find', { body: { name: 'Jordan Sample' }, cookie })).json.party;
  assert.equal(party.responded, true);
  assert.equal(party.song, 'September');
  assert.equal(party.note, 'Congrats!');
  assert.deepEqual(party.guests, [
    { id: 'jordan', name: 'Jordan Sample', plusOne: false, attending: true, dietary: 'No peanuts' },
    { id: 'jordan-guest', name: 'Taylor Guest', plusOne: true, attending: true, dietary: '' },
  ]);

  const declined = jordanResponse({
    guests: [
      { id: 'jordan', attending: true, dietary: 'No peanuts' },
      { id: 'jordan-guest', attending: false, name: 'Taylor Guest', dietary: 'Vegan' },
    ],
    note: '',
  });
  assert.equal((await call('POST', '/rsvp', { body: declined, cookie })).status, 200);
  party = (await call('POST', '/rsvp/find', { body: { name: 'jordan sample' }, cookie })).json.party;
  assert.equal(party.note, '');
  assert.deepEqual(party.guests[1], {
    id: 'jordan-guest', name: '', plusOne: true, attending: false, dietary: '',
  });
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
    jordanResponse({ guests: [
      { id: 'jordan', attending: true },
      { id: 'jordan-guest', attending: true, name: '  ' },
    ] }),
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
  assert.match(res.setCookie, /^wedding_admin=.*SameSite=Strict/);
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
  const anna = { partyId: 'anna-party', guests: [{ id: 'anna', attending: true, dietary: 'Vegetarian' }], song: 'Kalinka' };
  assert.equal((await call('POST', '/rsvp', { body: anna, cookie })).status, 200);

  const res = await call('GET', '/admin/rsvps', { cookie: await adminLogin() });
  assert.equal(res.status, 200);
  assert.deepEqual(res.json.parties.map((party) => party.id),
    ['alex-family', 'jordan-party', 'anna-party', 'chris-party', 'christine-party', 'pat-party', 'patricia-party']);
  const party = res.json.parties.find((item) => item.id === 'anna-party');
  assert.match(party.updated, /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  assert.deepEqual({ ...party, updated: 'checked above' }, {
    id: 'anna-party',
    responded: true,
    note: '',
    song: 'Kalinka',
    updated: 'checked above',
    guests: [{ id: 'anna', name: 'Анна Иванова', plusOne: false, attending: true, dietary: 'Vegetarian', needsName: false }],
  });
  const waiting = res.json.parties.find((item) => item.id === 'chris-party');
  assert.equal(waiting.responded, false);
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

test('logging out of the admin list clears its cookie', async () => {
  const res = await call('POST', '/admin/logout', { cookie: await adminLogin() });
  assert.equal(res.status, 200);
  assert.match(res.setCookie, /^wedding_admin=;.*Expires=Thu, 01 Jan 1970/);
});

test('a guest the list knows only by a first name cannot be found yet', async () => {
  const cookie = await login();
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'Pat' }, cookie })).status, 404);
  assert.equal((await call('POST', '/rsvp/find', { body: { name: 'pat ' }, cookie })).status, 404);
});

test('the admin list marks listed guests who still need a full name, but not plus-ones', async () => {
  const parties = (await call('GET', '/admin/rsvps', { cookie: await adminLogin() })).json.parties;
  const needsName = parties.flatMap((party) => party.guests).filter((guest) => guest.needsName).map((guest) => guest.id);
  assert.deepEqual(needsName, ['pat', 'pat-partner']);
});

test('filling in a name needs the admin password', async () => {
  const body = { guestId: 'pat', name: 'Pat Example' };
  assert.equal((await call('POST', '/admin/guests/name', { body })).status, 401);
  assert.equal((await call('POST', '/admin/guests/name', { body, cookie: await login() })).status, 401);
  assert.equal(partyOnDisk('pat-party').guests[0].name, 'Pat');
});

test('a filled-in name must be a whole name that no other party has', async () => {
  const cookie = await adminLogin();
  const cases = [
    [{ guestId: 'pat', name: 'Pat' }, 400],
    [{ guestId: 'pat', name: '   ' }, 400],
    [{ guestId: 'pat', name: 'Pat ' + 'x'.repeat(100) }, 400],
    [{ guestId: 'pat', name: 42 }, 400],
    [{ guestId: 'nobody', name: 'Pat Example' }, 404],
    [{ guestId: 'jordan-guest', name: 'Pat Example' }, 404],
    [{ guestId: 'pat', name: 'jordan sample' }, 409],
    [{ guestId: 'pat', name: 'Alexandra Example' }, 409],
  ];
  for (const [body, status] of cases) {
    assert.equal((await call('POST', '/admin/guests/name', { body, cookie })).status, status, JSON.stringify(body));
  }
  assert.equal(partyOnDisk('pat-party').guests[0].name, 'Pat');
});

test('a filled-in name is saved to the guest list, and the guest can then RSVP', async () => {
  const res = await call('POST', '/admin/guests/name', {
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
  const clash = await call('POST', '/admin/guests/name', { body: { guestId: 'pat', name: 'Pat Other' }, cookie });
  assert.equal(clash.status, 409);
  assert.equal(partyOnDisk('pat-party').guests[0].name, 'Pat');

  const res = await call('POST', '/admin/guests/name', { body: { guestId: 'pat', name: 'Pat Example' }, cookie });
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
