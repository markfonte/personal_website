var express = require('express');
var crypto = require('crypto');
var fs = require('fs');
var path = require('path');
var roses = require('../db/roses.js');
var rsvp = require('../db/rsvp.js');
var spotify = require('../spotify.js');
var router = express.Router();

const COOKIE_NAME = 'wedding_auth';
const ADMIN_COOKIE_NAME = 'wedding_admin';
const GUEST_COOKIE_NAME = 'wedding_guest';
const ROSES_COOKIE_NAME = 'wedding_roses';
const SONG_QUERY_MAX = 200;
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const GUEST_MS = 120 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const CONTENT_FILE = process.env.WEDDING_CONTENT_FILE || path.join(__dirname, '..', 'wedding_content.json');
const PHOTOS_DIR = process.env.WEDDING_PHOTOS_DIR || path.join(__dirname, '..', 'wedding_photos');
const MAP_FILE = process.env.WEDDING_MAP_FILE || path.join(__dirname, '..', 'wedding_map.json');
const SEEN_PAGE = /^[a-z0-9-]{1,30}$/;
const SEEN_ITEM_MAX = 200;
const ROSES_MAX = 500;
const SENDER_ID = /^[0-9a-f-]{36}$/;
const PHOTO_FILE = /^[\w-]+\.(jpe?g|png|webp|gif)$/i;
const loginAttempts = new Map();

router.use(function (req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
});

function getPassword() {
  return process.env.WEDDING_PASSWORD || '';
}

// Guests type theirs from a printed invitation, and phones add capitals and spaces.
function forgiving(password) {
  return password.toLowerCase().replace(/\s/g, '');
}

// Unset, or the same as the guest password, turns the admin page off. Keeping the passwords
// different also signs admin cookies with a different key, so no guest cookie can pass as one.
function getAdminPassword() {
  const admin = process.env.WEDDING_ADMIN_PASSWORD || '';
  return forgiving(admin) !== forgiving(getPassword()) ? admin : '';
}

// Guests who log in with this one also see the entries marked private. If it matched another password,
// every guest would see those entries, or these guests' logins would open the admin page.
function getPrivatePassword() {
  const password = process.env.WEDDING_PRIVATE_PASSWORD || '';
  return [getPassword(), getAdminPassword()].map(forgiving).includes(forgiving(password)) ? '' : password;
}

function guestPasswords() {
  return [getPassword(), getPrivatePassword()];
}

function readContent() {
  try {
    return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      return {};
    }
    throw err;
  }
}

function guestContent(showPrivate) {
  const content = readContent();
  for (const [key, value] of Object.entries(content)) {
    if (Array.isArray(value)) {
      content[key] = value
        .filter((entry) => showPrivate || !entry.private)
        .map(({ privateVersion, ...entry }) => (showPrivate ? { ...entry, ...privateVersion } : entry));
    }
  }
  return content;
}

// The guest a browser remembers, so they don't have to type their name again. It's no proof of who they are:
// any guest can look up any name, so nothing private may depend on it.
function rememberedGuest(guestId, visibleEvents) {
  const { party, guest } = rsvp.findById(guestId);
  return party ? { name: guest.name, party: rsvp.guestView(party, visibleEvents) } : null;
}

function contentResponse(req, showPrivate) {
  const content = guestContent(showPrivate);
  const guest = rememberedGuest(readCookie(req, GUEST_COOKIE_NAME), eventIds(content));
  return { ok: true, ...content, rsvpOpen: rsvp.isOpen(), guest, admin: isAdmin(req) };
}

// The schedule events the RSVP asks about. The "main" one is the wedding itself, so its answer is whether
// a guest is attending at all. The others each have an "rsvp" id.
function rsvpEvents(content) {
  const schedule = Array.isArray(content.schedule) ? content.schedule : [];
  return schedule.filter((entry) => entry.main || entry.rsvp).map((entry) => ({
    title: entry.title,
    private: Boolean(entry.private),
    ...(entry.main ? { main: true } : { rsvp: entry.rsvp }),
  }));
}

function eventIds(content) {
  return rsvpEvents(content).filter((event) => event.rsvp).map((event) => event.rsvp);
}

function adminResponse() {
  return { ok: true, parties: rsvp.report(), events: rsvpEvents(readContent()) };
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(key, expiresAt) {
  const payload = String(expiresAt);
  const sig = crypto.createHmac('sha256', key).update(payload).digest('hex');
  return payload + '.' + sig;
}

function verifyToken(token, key) {
  if (!token || !key) {
    return false;
  }
  const separator = token.indexOf('.');
  if (separator === -1) {
    return false;
  }
  const payload = token.slice(0, separator);
  const expected = crypto.createHmac('sha256', key).update(payload).digest('hex');
  if (!safeEqual(token.slice(separator + 1), expected)) {
    return false;
  }
  const expiresAt = Number(payload);
  return Number.isFinite(expiresAt) && Date.now() <= expiresAt;
}

function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) {
    return '';
  }
  const prefix = name + '=';
  const parts = header.split(';');
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    if (part.startsWith(prefix)) {
      try {
        return decodeURIComponent(part.slice(prefix.length));
      } catch {
        return '';
      }
    }
  }
  return '';
}

function cookieOptions(req) {
  const forwarded = (req.get('x-forwarded-proto') || '').split(',')[0].trim();
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || forwarded === 'https',
    path: '/',
  };
}

function tooManyAttempts(ip) {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  if (recent.length === 0) {
    loginAttempts.delete(ip);
    return false;
  }
  loginAttempts.set(ip, recent);
  return recent.length >= LOGIN_MAX_ATTEMPTS;
}

function recordFailure(ip) {
  const now = Date.now();
  for (const [other, times] of loginAttempts) {
    if (now - times.at(-1) >= LOGIN_WINDOW_MS) {
      loginAttempts.delete(other);
    }
  }
  const recent = loginAttempts.get(ip) || [];
  recent.push(now);
  loginAttempts.set(ip, recent);
}

function isLoggedIn(req, cookieName, passwords) {
  const token = readCookie(req, cookieName);
  return passwords.some((password) => verifyToken(token, password));
}

function requireCookie(cookieName, getPasswords) {
  return function (req, res, next) {
    if (!isLoggedIn(req, cookieName, getPasswords())) {
      return res.status(401).json({ ok: false });
    }
    next();
  };
}

function isAdmin(req) {
  return isLoggedIn(req, ADMIN_COOKIE_NAME, [getAdminPassword()]);
}

function seesPrivate(req) {
  return isLoggedIn(req, COOKIE_NAME, [getPrivatePassword()]);
}

function guestEventIds(req) {
  return eventIds(guestContent(seesPrivate(req)));
}

const requireAuth = requireCookie(COOKIE_NAME, guestPasswords);
const requireAdmin = requireCookie(ADMIN_COOKIE_NAME, () => [getAdminPassword()]);

// Returns the password that matched. If none did, sends the error response and returns an empty string.
// Guest and admin failures are counted apart, so guests' typos never lock out the admin page.
function checkPassword(req, res, passwords, scope, simplify = (password) => password) {
  const client = scope + ' ' + (req.ip || req.socket.remoteAddress || '');
  if (tooManyAttempts(client)) {
    res.status(429).json({ ok: false });
    return '';
  }
  const typed = req.body && req.body.password;
  const matches = (password) => password && safeEqual(simplify(typed), simplify(password));
  const match = typeof typed === 'string' && passwords.find(matches);
  if (!match) {
    recordFailure(client);
    res.status(401).json({ ok: false });
    return '';
  }
  loginAttempts.delete(client);
  return match;
}

function forgetGuest(req, res) {
  res.clearCookie(GUEST_COOKIE_NAME, cookieOptions(req));
  res.clearCookie(ROSES_COOKIE_NAME, cookieOptions(req));
}

function adminCookieOptions(req) {
  return { ...cookieOptions(req), sameSite: 'strict' };
}

router.post('/login', function (req, res) {
  const password = checkPassword(req, res, guestPasswords(), 'guest', forgiving);
  if (!password) {
    return;
  }
  res.cookie(COOKIE_NAME, signToken(password, Date.now() + YEAR_MS), {
    ...cookieOptions(req),
    maxAge: YEAR_MS,
  });
  res.json(contentResponse(req, password === getPrivatePassword()));
});

router.post('/logout', function (req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions(req));
  forgetGuest(req, res);
  res.clearCookie(ADMIN_COOKIE_NAME, adminCookieOptions(req));
  res.json({ ok: true });
});

// Remembers what a guest last looked at on a page.
router.post('/seen', requireAuth, function (req, res) {
  const { page, item } = req.body || {};
  if (typeof page !== 'string' || !SEEN_PAGE.test(page)
    || typeof item !== 'string' || !item || item.length > SEEN_ITEM_MAX) {
    return res.status(400).json({ ok: false });
  }
  res.cookie('wedding_seen_' + page, item, {
    ...cookieOptions(req),
    // The page reads this one.
    httpOnly: false,
    maxAge: YEAR_MS,
  });
  res.json({ ok: true });
});

router.post('/admin/login', function (req, res) {
  if (!checkPassword(req, res, [getAdminPassword()], 'admin')) {
    return;
  }
  res.cookie(ADMIN_COOKIE_NAME, signToken(getAdminPassword(), Date.now() + YEAR_MS), {
    ...adminCookieOptions(req),
    maxAge: YEAR_MS,
  });
  res.json(adminResponse());
});

router.get('/admin/rsvps', requireAdmin, function (req, res) {
  res.json(adminResponse());
});

const guestChanges = { add: rsvp.addGuests, edit: rsvp.editGuest, remove: rsvp.removeGuest };
const changeErrors = { invalid: 400, 'not-found': 404, taken: 409 };

for (const [action, change] of Object.entries(guestChanges)) {
  router.post('/admin/guests/' + action, requireAdmin, function (req, res) {
    const { error, name } = change(req.body || {}, eventIds(readContent()));
    if (error) {
      return res.status(changeErrors[error]).json({ ok: false, name });
    }
    res.json({ ok: true, parties: rsvp.report() });
  });
}

async function sendSongs(req, res) {
  const links = req.body && req.body.links;
  if (!Array.isArray(links) || links.some((link) => typeof link !== 'string')) {
    return res.status(400).json({ ok: false });
  }
  res.json({ ok: true, songs: await spotify.findSongs(links) });
}

// Guests and admins sign in separately, so each gets a way to look up song details.
router.post('/songs/find', requireAuth, sendSongs);
router.post('/admin/songs/find', requireAdmin, sendSongs);

router.post('/songs/search', requireAuth, async function (req, res) {
  const text = req.body && req.body.text;
  if (typeof text !== 'string' || !text.trim() || text.length > SONG_QUERY_MAX) {
    return res.status(400).json({ ok: false });
  }
  res.json({ ok: true, songs: await spotify.searchSongs(text.trim()) });
});

// Always answers 200, so the main site can ask on every visit without an error in the browser's console.
router.get('/session', function (req, res) {
  res.json({ ok: true, loggedIn: isLoggedIn(req, COOKIE_NAME, guestPasswords()) });
});

router.get('/content', requireAuth, function (req, res) {
  res.json(contentResponse(req, seesPrivate(req)));
});

router.post('/rsvp/find', requireAuth, function (req, res) {
  const { name, remember } = req.body || {};
  const { party, guest } = rsvp.findByName(name);
  if (!party) {
    return res.status(404).json({ ok: false });
  }
  const visibleEvents = guestEventIds(req);
  const response = { ok: true, party: rsvp.guestView(party, visibleEvents) };
  if (remember) {
    // Looking up someone else, such as a grandparent, doesn't change who is remembered.
    response.guest = rememberedGuest(readCookie(req, GUEST_COOKIE_NAME), visibleEvents);
    if (!response.guest) {
      res.cookie(GUEST_COOKIE_NAME, guest.id, { ...cookieOptions(req), maxAge: GUEST_MS });
      // Roses sent from here before were someone else's.
      res.clearCookie(ROSES_COOKIE_NAME, cookieOptions(req));
      response.guest = { name: guest.name, party: response.party };
    }
  }
  res.json(response);
});

router.post('/rsvp/forget', function (req, res) {
  forgetGuest(req, res);
  res.json({ ok: true });
});

router.post('/rsvp', requireAuth, function (req, res) {
  const visibleEvents = guestEventIds(req);
  const party = rsvp.getParty(req.body && req.body.partyId);
  const response = party && rsvp.parseResponse(party, req.body, visibleEvents);
  if (!response) {
    return res.status(400).json({ ok: false });
  }
  rsvp.saveResponse(party, response);
  res.json({ ok: true, party: rsvp.guestView(party, visibleEvents) });
});

// A random id, so roses are anonymous until their sender adds a name.
function roseSender(req, res) {
  const saved = readCookie(req, ROSES_COOKIE_NAME);
  if (SENDER_ID.test(saved)) {
    return saved;
  }
  const senderId = crypto.randomUUID();
  res.cookie(ROSES_COOKIE_NAME, senderId, { ...cookieOptions(req), maxAge: GUEST_MS });
  return senderId;
}

function rememberedId(req) {
  return rsvp.findById(readCookie(req, GUEST_COOKIE_NAME)).guest?.id ?? null;
}

router.get('/roses', requireAuth, function (req, res) {
  res.json({ ok: true, ...roses.standings(roseSender(req, res), rememberedId(req)) });
});

router.post('/roses', requireAuth, function (req, res) {
  const { count, named } = req.body || {};
  if (!Number.isInteger(count) || count < 0 || count > ROSES_MAX || ![undefined, true, false].includes(named)) {
    return res.status(400).json({ ok: false });
  }
  const senderId = roseSender(req, res);
  const guestId = rememberedId(req);
  roses.send(senderId, guestId, count, named);
  res.json({ ok: true, ...roses.standings(senderId, guestId) });
});

// Only a file that was found gets cached, so one uploaded later still shows up.
function sendPrivateFile(res, root, file, caching) {
  res.sendFile(file, { root, headers: { 'Cache-Control': 'private, ' + caching } }, function (err) {
    if (err && !res.headersSent) {
      res.status(err.status || 500).json({ ok: false });
    }
  });
}

router.get('/photos/:file', requireAuth, function (req, res) {
  if (!PHOTO_FILE.test(req.params.file)) {
    return res.status(404).json({ ok: false });
  }
  sendPrivateFile(res, PHOTOS_DIR, req.params.file, 'max-age=86400');
});

// The map on the Lodging page, which browsers keep but check for a newer one.
router.get('/map', requireAuth, function (req, res) {
  sendPrivateFile(res, path.dirname(MAP_FILE), path.basename(MAP_FILE), 'no-cache');
});

module.exports = router;
