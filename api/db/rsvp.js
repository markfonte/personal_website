var fs = require('fs');
var path = require('path');
const db = require('./index.js');

const GUESTS_FILE = process.env.WEDDING_GUESTS_FILE || path.join(__dirname, '..', 'wedding_guests.json');
const LIMITS = { name: 100, dietary: 300, song: 200, note: 1000 };

function isOpen() {
  return fs.existsSync(GUESTS_FILE);
}

function readParties() {
  try {
    return JSON.parse(fs.readFileSync(GUESTS_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

function normalizeName(name) {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’.]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// Saves to a new file and swaps it in, so no request ever reads a half-written list.
function writeParties(parties) {
  const temp = GUESTS_FILE + '.tmp';
  fs.rmSync(temp, { force: true });
  fs.writeFileSync(temp, JSON.stringify(parties, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(temp, GUESTS_FILE);
}

function hasFullName(name) {
  return typeof name === 'string' && normalizeName(name).includes(' ');
}

function partyHasName(party, wanted) {
  return party.guests.some((guest) =>
    [guest.name].concat(guest.aliases || []).some((known) => typeof known === 'string' && normalizeName(known) === wanted)
  );
}

// Only whole names match, so a guest the list knows by a first name alone
// can't be found until the admin page fills in the rest.
function findParty(name) {
  if (!hasFullName(name)) {
    return null;
  }
  const wanted = normalizeName(name);
  const matches = readParties().filter((party) => partyHasName(party, wanted));
  return matches.length === 1 ? matches[0] : null;
}

function getParty(partyId) {
  return readParties().find((party) => party.id === partyId) || null;
}

function withResponses(party) {
  const saved = db.prepare('SELECT note, song FROM rsvp_parties WHERE partyid = ?').get(party.id);
  const rows = db.prepare('SELECT guestid, attending, name, dietary FROM rsvp_guests WHERE partyid = ?').all(party.id);
  const answers = new Map(rows.map((row) => [row.guestid, row]));
  return {
    id: party.id,
    responded: Boolean(saved),
    note: (saved && saved.note) || '',
    song: (saved && saved.song) || '',
    guests: party.guests.map((guest) => {
      const answer = answers.get(guest.id);
      return {
        id: guest.id,
        name: guest.plusOne ? (answer && answer.name) || '' : guest.name,
        plusOne: Boolean(guest.plusOne),
        attending: answer ? Boolean(answer.attending) : null,
        dietary: (answer && answer.dietary) || '',
      };
    }),
  };
}

function readText(value, max) {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    return undefined;
  }
  const text = value.trim();
  return text.length <= max ? text : undefined;
}

function parseResponse(party, body) {
  if (!body || !Array.isArray(body.guests) || body.guests.length !== party.guests.length) {
    return null;
  }
  const note = readText(body.note, LIMITS.note);
  const song = readText(body.song, LIMITS.song);
  if (note === undefined || song === undefined) {
    return null;
  }
  const guests = [];
  for (const guest of party.guests) {
    const answer = body.guests.find((item) => item && item.id === guest.id);
    if (!answer || typeof answer.attending !== 'boolean') {
      return null;
    }
    const name = guest.plusOne ? readText(answer.name, LIMITS.name) : '';
    const dietary = readText(answer.dietary, LIMITS.dietary);
    if (name === undefined || dietary === undefined || (guest.plusOne && answer.attending && !name)) {
      return null;
    }
    guests.push({
      id: guest.id,
      attending: answer.attending,
      name: answer.attending && name ? name : null,
      dietary: answer.attending && dietary ? dietary : null,
    });
  }
  return { guests, note: note || null, song: song || null };
}

const saveResponse = db.transaction((party, response) => {
  db.prepare(`INSERT INTO rsvp_parties (partyid, note, song) VALUES (?, ?, ?)
    ON CONFLICT(partyid) DO UPDATE SET note = excluded.note, song = excluded.song, updated = CURRENT_TIMESTAMP`)
    .run(party.id, response.note, response.song);
  const saveGuest = db.prepare(`INSERT INTO rsvp_guests (guestid, partyid, attending, name, dietary) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(guestid) DO UPDATE SET partyid = excluded.partyid, attending = excluded.attending,
    name = excluded.name, dietary = excluded.dietary, updated = CURRENT_TIMESTAMP`);
  for (const guest of response.guests) {
    saveGuest.run(guest.id, party.id, guest.attending ? 1 : 0, guest.name, guest.dietary);
  }
});

// A plus-one is named when they RSVP, so only listed guests can be missing a name.
function report() {
  const saved = db.prepare('SELECT updated FROM rsvp_parties WHERE partyid = ?');
  return readParties().map((party) => {
    const responses = withResponses(party);
    return {
      ...responses,
      updated: saved.get(party.id)?.updated || null,
      guests: responses.guests.map((guest) => ({ ...guest, needsName: !guest.plusOne && !hasFullName(guest.name) })),
    };
  });
}

// Returns 'ok', or why the name wasn't saved: 'invalid', 'not-found' or 'taken'.
function renameGuest(guestId, name) {
  const text = readText(name, LIMITS.name);
  if (!text || !hasFullName(text)) {
    return 'invalid';
  }
  const parties = readParties();
  const party = parties.find((item) => item.guests.some((guest) => guest.id === guestId && !guest.plusOne));
  if (!party) {
    return 'not-found';
  }
  const guest = party.guests.find((item) => item.id === guestId);
  let aliases = guest.aliases;
  // Other first names, like Tatiana for Tati, get the same last name once there is one.
  if (!hasFullName(guest.name) && aliases !== undefined) {
    const lastName = text.split(/\s+/).slice(1).join(' ');
    aliases = [].concat(aliases).map((alias) =>
      typeof alias === 'string' && alias.trim() && !hasFullName(alias) ? alias.trim() + ' ' + lastName : alias
    );
  }
  // Lookups find nobody when a name matches two parties, so keep names unique across parties.
  const names = [text].concat(aliases || []).filter((known) => typeof known === 'string');
  if (parties.some((other) => other.id !== party.id && names.some((known) => partyHasName(other, normalizeName(known))))) {
    return 'taken';
  }
  guest.name = text;
  if (aliases !== undefined) {
    guest.aliases = aliases;
  }
  writeParties(parties);
  return 'ok';
}

module.exports = { isOpen, findParty, getParty, withResponses, parseResponse, saveResponse, report, renameGuest };
