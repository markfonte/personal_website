const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Database = require('better-sqlite3');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-test-'));
process.env.DB_PATH = path.join(dir, 'test.sqlite3');
const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'sql', 'create_personal_website.sql'), 'utf8');
new Database(process.env.DB_PATH).exec(schema).close();

const app = require('../app.js');
let server;
let base;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://localhost:${server.address().port}/api`;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

function post(route, body) {
  return fetch(base + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('errors are JSON and never show the stack', async () => {
  const cases = [[await fetch(base + '/nope'), 404], [await post('/like', '{not json'), 400]];
  for (const [res, status] of cases) {
    const text = await res.text();
    assert.equal(res.status, status);
    assert.deepEqual(JSON.parse(text), { ok: false });
    assert.doesNotMatch(text, /app\.js|node_modules/);
  }
});

test('likes count up and down', async () => {
  const count = async () => (await (await post('/like/get', { page: 'home' })).json())[0].numlikes;
  assert.equal(await count(), 0);
  assert.equal((await post('/like', { page: 'home' })).status, 200);
  assert.equal(await count(), 1);
  assert.equal((await post('/like/unlike', { page: 'home' })).status, 200);
  assert.equal(await count(), 0);
});

test('every like button on the site has a row to count into', () => {
  const src = path.join(__dirname, '..', '..', 'client', 'src');
  const names = new Set();
  for (const file of fs.readdirSync(src, { recursive: true }).filter((f) => /\.jsx?$/.test(f))) {
    for (const match of fs.readFileSync(path.join(src, file), 'utf8').matchAll(/likeName=["']([^"']+)["']/g)) {
      names.add(match[1]);
    }
  }
  const db = new Database(process.env.DB_PATH, { readonly: true });
  const rows = new Set(db.prepare('SELECT pagename FROM likes').all().map((row) => row.pagename));
  db.close();

  assert.ok(names.has('home'));
  assert.deepEqual([...names].filter((name) => !rows.has(name)), []);
});

test('likes without a page are rejected instead of hanging', async () => {
  for (const route of ['/like', '/like/unlike', '/like/get']) {
    const res = await post(route, {});
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { ok: false });
  }
});

test('only local development pages can call the API from another address', async () => {
  const allowed = async (origin) => {
    const res = await fetch(base + '/api_heartbeat', { headers: { Origin: origin } });
    return res.headers.get('access-control-allow-origin');
  };
  assert.equal(await allowed('http://localhost:3000'), 'http://localhost:3000');
  assert.equal(await allowed('http://localhost:3100'), 'http://localhost:3100');
  for (const origin of ['https://example.com', 'https://other.fonte.com', 'http://localhost.example.com', 'https://example.com/http://localhost:3000']) {
    assert.equal(await allowed(origin), null, origin);
  }
});
