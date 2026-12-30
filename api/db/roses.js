const db = require('./index.js');
const rsvp = require('./rsvp.js');

function showsName(guestId) {
  return db.prepare('SELECT 1 FROM rose_senders WHERE guestid = ?').get(guestId) !== undefined;
}

// A guest's name shows or hides for their roses from every device. Without a choice, it stays as it is.
const send = db.transaction((senderId, guestId, count, named = showsName(guestId)) => {
  if (!named) {
    db.prepare('UPDATE rose_senders SET guestid = NULL WHERE guestid = ?').run(guestId);
  }
  db.prepare(`INSERT INTO rose_senders (senderid, guestid, roses) VALUES (?, ?, ?)
    ON CONFLICT(senderid) DO UPDATE SET guestid = excluded.guestid, roses = roses + excluded.roses`)
    .run(senderId, named ? guestId : null, count);
});

// The leader without a name is everyone anonymous, combined.
function standings(senderId, guestId) {
  const names = rsvp.guestNames();
  const named = showsName(guestId);
  const totals = new Map();
  let mine = 0;
  for (const { senderid, guestid, roses } of db.prepare('SELECT * FROM rose_senders WHERE roses > 0').all()) {
    const id = names.get(guestid) ? guestid : null;
    totals.set(id, (totals.get(id) || 0) + roses);
    if (senderid === senderId || (named && guestid === guestId)) {
      mine += roses;
    }
  }
  const leaders = [...totals]
    .map(([id, roses]) => ({ name: id && names.get(id), roses, mine: named && id === guestId }))
    .sort((a, b) => b.roses - a.roses);
  return { total: leaders.reduce((sum, { roses }) => sum + roses, 0), mine, named, leaders };
}

module.exports = { send, standings };
