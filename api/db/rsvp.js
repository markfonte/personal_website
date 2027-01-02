var crypto = require('crypto');
var fs = require('fs');
var path = require('path');
const db = require('./index.js');
const { otherFirstNames } = require('./firstNames.js');
const { trackLink } = require('../spotify.js');

const GUESTS_FILE = process.env.WEDDING_GUESTS_FILE || path.join(__dirname, '..', 'wedding_guests.json');
const LIMITS = { name: 100, dietary: 300, song: 200, songs: 5, note: 1000, list: 20 };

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

function aliasesOf(guest) {
  return [].concat(guest.aliases || []).filter((alias) => typeof alias === 'string');
}

function namesOf(guest) {
  return [guest.name || ''].concat(aliasesOf(guest));
}

// Turns "Mr. and Mrs. Alex Lee Example Jr." into "alex example".
function firstAndLastName(name) {
  return normalizeName(name)
    .replace(/^(?:(?:mr|mrs|ms|miss|mx|dr|and) )+/, '')
    .replace(/(?: (?:jr|sr|ii|iii|iv))+$/, '')
    .replace(/ .* /, ' ');
}

function guestNamed(party, wanted, simplify = normalizeName) {
  return party.guests.find((guest) => namesOf(guest).some((known) => wanted.includes(simplify(known))));
}

// A guest the list knows by a first name alone can't be found until the admin page fills in the rest.
// An exact name always wins, so ignoring titles and middle names, and then trying nicknames, never hides the right party.
function findByName(name) {
  if (!hasFullName(name)) {
    return {};
  }
  const parties = readParties();
  const [first, last] = firstAndLastName(name).split(' ');
  const withLastName = (firstNames) => (last ? firstNames.map((other) => `${other} ${last}`) : []);
  const attempts = [
    [normalizeName, [normalizeName(name)]],
    [firstAndLastName, withLastName([first])],
    [firstAndLastName, withLastName(otherFirstNames(first))],
  ];
  for (const [simplify, wanted] of attempts) {
    const matches = parties.map((party) => ({ party, guest: guestNamed(party, wanted, simplify) }))
      .filter(({ guest }) => guest);
    if (matches.length > 0) {
      return matches.length === 1 ? matches[0] : {};
    }
  }
  return {};
}

function findById(guestId) {
  return findGuest(readParties(), guestId);
}

function guestNames() {
  return new Map(readParties().flatMap((party) => party.guests).map((guest) => [guest.id, guest.name]));
}

function getParty(partyId) {
  return readParties().find((party) => party.id === partyId) || null;
}

function savedSongs(row) {
  return row && row.song ? row.song.split('\n') : [];
}

function withResponses(party) {
  const saved = db.prepare('SELECT note, song FROM rsvp_parties WHERE partyid = ?').get(party.id);
  const rows = db.prepare('SELECT guestid, attending, dietary FROM rsvp_guests WHERE partyid = ?').all(party.id);
  const answers = new Map(rows.map((row) => [row.guestid, row]));
  const eventRows = db.prepare(`SELECT guestid, event, rsvp_events.attending FROM rsvp_events
    JOIN rsvp_guests USING (guestid) WHERE partyid = ?`).all(party.id);
  const guests = party.guests.map((guest) => {
    const answer = answers.get(guest.id);
    return {
      id: guest.id,
      name: guest.name || '',
      attending: answer ? Boolean(answer.attending) : null,
      dietary: (answer && answer.dietary) || '',
      events: Object.fromEntries(eventRows.filter((row) => row.guestid === guest.id)
        .map((row) => [row.event, Boolean(row.attending)])),
    };
  });
  return {
    id: party.id,
    note: (saved && saved.note) || '',
    songs: savedSongs(saved),
    guests,
  };
}

// Any guest can look up any party, so they only learn whether it has a note or dietary needs, not what they say.
// They only see answers for the events their password shows them.
function guestView(party, eventIds) {
  const { note, guests, ...rest } = withResponses(party);
  return {
    ...rest,
    hasNote: note !== '',
    skipNoGifts: party.skipNoGifts,
    guests: guests.map(({ dietary, events, ...guest }) => ({
      ...guest,
      hasDietary: dietary !== '',
      events: Object.fromEntries(eventIds.map((id) => [id, events[id] ?? null])),
    })),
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

// Songs are saved one per line. A Spotify song is saved as only its link, because
// Spotify's terms don't allow keeping its details.
function readSongs(value) {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const songs = value.map((item) => readText(item, LIMITS.song));
  if (songs.includes(undefined)) {
    return undefined;
  }
  const unique = new Set(songs.filter(Boolean).map((song) => trackLink(song) || song.replace(/\s+/g, ' ')));
  return unique.size <= LIMITS.songs ? [...unique] : undefined;
}

// An event left out keeps its saved answer.
function readEvents(value, eventIds) {
  const answers = eventIds.map((id) => [id, value?.[id] ?? null]).filter(([, attending]) => attending !== null);
  return answers.every(([, attending]) => typeof attending === 'boolean') ? answers : undefined;
}

// Anything left out keeps what's saved. The RSVP page sends only what a guest changed, so a page left open
// on one phone never undoes what was saved from another.
function parseResponse(party, body, eventIds) {
  if (!body || !Array.isArray(body.guests) || body.guests.length !== party.guests.length) {
    return null;
  }
  const saved = withResponses(party);
  const note = readText(body.note, LIMITS.note);
  const songs = readSongs(body.songs ?? saved.songs);
  if (note === undefined || songs === undefined) {
    return null;
  }
  const guests = [];
  for (const guest of saved.guests) {
    const answer = body.guests.find((item) => item && item.id === guest.id);
    const attending = answer?.attending ?? guest.attending;
    if (!answer || typeof attending !== 'boolean') {
      return null;
    }
    const dietary = readText(answer.dietary, LIMITS.dietary);
    const events = readEvents(answer.events, eventIds);
    if (dietary === undefined || !events) {
      return null;
    }
    guests.push({
      id: guest.id,
      attending,
      dietary: (attending && (dietary || guest.dietary)) || null,
      events,
    });
  }
  const anyoneAttending = guests.some((guest) => guest.attending);
  return { guests, note: note || null, song: (anyoneAttending && songs.join('\n')) || null };
}

function saveAnswer(partyId, answer) {
  db.prepare(`INSERT INTO rsvp_guests (guestid, partyid, attending, dietary) VALUES (?, ?, ?, ?)
    ON CONFLICT(guestid) DO UPDATE SET partyid = excluded.partyid, attending = excluded.attending,
    dietary = excluded.dietary, updated = CURRENT_TIMESTAMP`)
    .run(answer.id, partyId, answer.attending ? 1 : 0, answer.dietary);
}

function saveEventAnswer(guestId, event, attending) {
  if (attending === null) {
    db.prepare('DELETE FROM rsvp_events WHERE guestid = ? AND event = ?').run(guestId, event);
    return;
  }
  db.prepare(`INSERT INTO rsvp_events (guestid, event, attending) VALUES (?, ?, ?)
    ON CONFLICT(guestid, event) DO UPDATE SET attending = excluded.attending, updated = CURRENT_TIMESTAMP`)
    .run(guestId, event, attending ? 1 : 0);
}

const saveResponse = db.transaction((party, response) => {
  db.prepare(`INSERT INTO rsvp_parties (partyid, note, song) VALUES (?, ?, ?)
    ON CONFLICT(partyid) DO UPDATE SET note = COALESCE(excluded.note, note), song = excluded.song, updated = CURRENT_TIMESTAMP`)
    .run(party.id, response.note, response.song);
  response.guests.forEach((answer) => {
    saveAnswer(party.id, answer);
    answer.events.forEach(([event, attending]) => saveEventAnswer(answer.id, event, attending));
  });
});

function report() {
  const saved = new Map(db.prepare('SELECT partyid, updated FROM rsvp_parties').all().map((row) => [row.partyid, row.updated]));
  const answered = new Map(db.prepare('SELECT guestid, updated FROM rsvp_guests').all().map((row) => [row.guestid, row.updated]));
  return readParties().map((party) => {
    const responses = withResponses(party);
    return {
      ...responses,
      updated: saved.get(party.id) || null,
      guests: responses.guests.map((guest, index) => ({
        ...guest,
        aliases: aliasesOf(party.guests[index]),
        updated: answered.get(guest.id) || null,
        needsName: !hasFullName(guest.name),
      })),
    };
  });
}

// The random ending keeps a new guest from picking up answers saved under an old id.
function newId(name) {
  return normalizeName(name).replace(/ /g, '-') + '-' + crypto.randomBytes(3).toString('hex');
}

function readName(value) {
  const text = readText(value, LIMITS.name);
  return text && normalizeName(text) ? text : undefined;
}

function readAliases(value) {
  if (!Array.isArray(value) || value.length > LIMITS.list) {
    return undefined;
  }
  const aliases = value.map((alias) => readText(alias, LIMITS.name));
  return aliases.includes(undefined) ? undefined : aliases.filter(Boolean);
}

// Lookups need a first and last name, so a first name alone, like Alexandra for Alex, gets the guest's last name.
function setNames(guest, name, aliases) {
  const lastName = hasFullName(name) ? name.split(/\s+/).slice(1).join(' ') : '';
  guest.name = name;
  guest.aliases = [...new Set(aliases.map((alias) => (lastName && !hasFullName(alias) ? alias + ' ' + lastName : alias)))];
  if (guest.aliases.length === 0) {
    delete guest.aliases;
  }
}

// Lookups find nobody when a name matches two parties, so keep names unique across parties.
function findTakenName(parties, party, guests) {
  return guests.flatMap(namesOf).find((known) =>
    hasFullName(known) && parties.some((other) => other !== party && guestNamed(other, [normalizeName(known)]))
  );
}

function takeOut(parties, party, guest) {
  party.guests = party.guests.filter((other) => other !== guest);
  if (party.guests.length === 0) {
    parties.splice(parties.indexOf(party), 1);
  }
}

function findGuest(parties, guestId) {
  const party = parties.find((item) => item.guests.some((guest) => guest.id === guestId));
  return party ? { party, guest: party.guests.find((item) => item.id === guestId) } : {};
}

// Answers can only be saved for a party that has a row.
function addPartyRow(partyId) {
  db.prepare('INSERT INTO rsvp_parties (partyid) VALUES (?) ON CONFLICT DO NOTHING').run(partyId);
}

// An answer follows the guest who moves. The note and song stay behind unless the old party is now empty.
function moveAnswer(from, to, guest) {
  const select = db.prepare('SELECT note, song FROM rsvp_parties WHERE partyid = ?');
  const old = select.get(from.id);
  if (!old) {
    return;
  }
  addPartyRow(to.id);
  db.prepare('UPDATE rsvp_guests SET partyid = ? WHERE guestid = ?').run(to.id, guest.id);
  if (from.guests.length === 0) {
    const kept = select.get(to.id);
    const note = [kept.note, old.note].filter(Boolean).join('\n').slice(0, LIMITS.note);
    const songs = [...new Set([...savedSongs(kept), ...savedSongs(old)])].slice(0, LIMITS.songs);
    db.prepare('UPDATE rsvp_parties SET note = ?, song = ? WHERE partyid = ?').run(note || null, songs.join('\n') || null, to.id);
    db.prepare('DELETE FROM rsvp_parties WHERE partyid = ?').run(from.id);
  }
}

function savedAnswer(guestId) {
  return db.prepare('SELECT attending, dietary FROM rsvp_guests WHERE guestid = ?').get(guestId);
}

// Any part of the answer can change on its own. No attending answer clears everything that was saved.
function changeAnswer(party, guest, { attending, dietary, events }) {
  const saved = savedAnswer(guest.id);
  const next = attending === undefined && saved ? Boolean(saved.attending) : attending;
  if (typeof next !== 'boolean') {
    db.prepare('DELETE FROM rsvp_guests WHERE guestid = ?').run(guest.id);
    return;
  }
  addPartyRow(party.id);
  saveAnswer(party.id, {
    id: guest.id,
    attending: next,
    dietary: next ? (dietary === undefined && saved ? saved.dietary : dietary) || null : null,
  });
  events.forEach(([event, answer]) => saveEventAnswer(guest.id, event, answer));
}

// Fields left out stay undefined, so an edit can tell them from cleared ones. Answers to other events
// are kept with the guest's main one, so they need it to be there.
function readAnswer(change, eventIds, saved) {
  const { attending } = change;
  const dietary = change.dietary === undefined ? undefined : readText(change.dietary, LIMITS.dietary);
  const events = Object.entries(change.events ?? {});
  const isAnswer = (value) => [null, true, false].includes(value);
  const valid = (attending === undefined || isAnswer(attending))
    && (change.dietary === undefined || dietary !== undefined)
    && events.every(([event, answer]) => eventIds.includes(event) && isAnswer(answer))
    && (events.length === 0 || typeof attending === 'boolean' || (attending === undefined && saved));
  return valid ? { attending, dietary, events } : undefined;
}

// The admin page's changes return {} once saved, or why they weren't: 'invalid', 'not-found',
// or 'taken' with the name another party has. The list is saved last, so if that fails,
// the transaction undoes any change to the answers.
const addGuests = db.transaction(({ partyId, guests }, eventIds) => {
  if (!Array.isArray(guests) || guests.length > LIMITS.list) {
    return { error: 'invalid' };
  }
  const added = guests.map((item) => {
    const name = readName(item && item.name);
    const aliases = readAliases((item && item.aliases) || []);
    const answer = readAnswer(item || {}, eventIds);
    if (!name || !aliases || !answer) {
      return null;
    }
    const guest = { id: newId(name) };
    setNames(guest, name, aliases);
    return { guest, answer };
  });
  if (added.length === 0 || added.includes(null)) {
    return { error: 'invalid' };
  }
  const parties = readParties();
  let party = parties.find((item) => item.id === partyId);
  if (!party) {
    if (partyId) {
      return { error: 'not-found' };
    }
    party = { id: newId(added[0].guest.name + ' party'), guests: [] };
    parties.push(party);
  }
  const newGuests = added.map(({ guest }) => guest);
  const name = findTakenName(parties, party, newGuests);
  if (name) {
    return { error: 'taken', name };
  }
  party.guests.push(...newGuests);
  added.forEach(({ guest, answer }) => changeAnswer(party, guest, answer));
  writeParties(parties);
  return {};
});

// Only the fields sent change, so saving a name never overwrites an answer that came in meanwhile.
// A partyId of null gives the guest their own party.
const editGuest = db.transaction((change, eventIds) => {
  const parties = readParties();
  const { party, guest } = findGuest(parties, change.guestId);
  if (!party) {
    return { error: 'not-found' };
  }
  const { partyId } = change;
  const answer = readAnswer(change, eventIds, savedAnswer(guest.id));
  if (!answer) {
    return { error: 'invalid' };
  }

  const renamed = change.name !== undefined || change.aliases !== undefined;
  if (renamed) {
    const name = change.name === undefined ? guest.name : readName(change.name);
    const aliases = change.aliases === undefined ? aliasesOf(guest) : readAliases(change.aliases);
    if (name === undefined || !aliases) {
      return { error: 'invalid' };
    }
    setNames(guest, name, aliases);
  }

  let target = party;
  if (partyId !== undefined && partyId !== party.id) {
    target = partyId === null ? { id: newId(guest.name + ' party'), guests: [] } : parties.find((item) => item.id === partyId);
    if (!target) {
      return { error: 'not-found' };
    }
    takeOut(parties, party, guest);
    target.guests.push(guest);
    if (partyId === null) {
      parties.push(target);
    }
  }

  const moved = target !== party;
  const taken = (renamed || moved) && findTakenName(parties, target, [guest]);
  if (taken) {
    return { error: 'taken', name: taken };
  }
  if (moved) {
    moveAnswer(party, target, guest);
  }
  if (answer.attending !== undefined || answer.dietary !== undefined || answer.events.length > 0) {
    changeAnswer(target, guest, answer);
  }
  writeParties(parties);
  return {};
});

const removeGuest = db.transaction(({ guestId }) => {
  const parties = readParties();
  const { party, guest } = findGuest(parties, guestId);
  if (!party) {
    return { error: 'not-found' };
  }
  takeOut(parties, party, guest);
  db.prepare('DELETE FROM rsvp_guests WHERE guestid = ?').run(guest.id);
  if (party.guests.length === 0) {
    db.prepare('DELETE FROM rsvp_parties WHERE partyid = ?').run(party.id);
  }
  writeParties(parties);
  return {};
});

module.exports = {
  isOpen, findByName, findById, guestNames, getParty, guestView, parseResponse, saveResponse, report,
  addGuests, editGuest, removeGuest,
};
