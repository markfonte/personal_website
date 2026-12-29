var createError = require('http-errors');

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API_URL = 'https://api.spotify.com/v1/';
const TRACK_URL = 'https://open.spotify.com/track/';
const TRACK_LINK = /^https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/([A-Za-z0-9]{22})(?:[/?#]\S*)?$/;
// Spotify treats songs as unavailable unless it's told a country.
const MARKET = 'US';
const TIMEOUT_MS = 5000;
const RESULTS = 5;
const MAX_IDS = 100;
const CACHE_SIZE = 500;
const searches = createCache(10 * 60 * 1000);
const songs = createCache(24 * 60 * 60 * 1000);
let token = null;
let pausedUntil = 0;

// Spotify's terms only allow keeping song details for a short time, so they stay in memory.
function createCache(maxAge) {
  const entries = new Map();
  return {
    get(key) {
      const entry = entries.get(key);
      return entry && Date.now() < entry.expires ? entry.value : undefined;
    },
    set(key, value) {
      entries.delete(key);
      entries.set(key, { value, expires: Date.now() + maxAge });
      if (entries.size > CACHE_SIZE) {
        entries.delete(entries.keys().next().value);
      }
    },
  };
}

async function requestToken() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) {
    throw createError(503, 'Spotify is not set up');
  }
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64') },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw createError(503, 'Spotify refused the login with ' + response.status);
  }
  return (await response.json()).access_token;
}

// Requests made at the same time share one login.
function getToken() {
  if (!token) {
    const request = requestToken();
    token = request;
    request.catch(() => forgetToken(request));
  }
  return token;
}

function forgetToken(used) {
  if (token === used) {
    token = null;
  }
}

async function get(path, params) {
  if (Date.now() < pausedUntil) {
    throw createError(503, 'Spotify asked us to wait');
  }
  const url = API_URL + path + '?' + new URLSearchParams({ ...params, market: MARKET });
  const send = async (login) => fetch(url, {
    headers: { Authorization: 'Bearer ' + await login },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const login = getToken();
  let response = await send(login);
  // Logins last an hour.
  if (response.status === 401) {
    forgetToken(login);
    response = await send(getToken());
  }
  if (response.status === 429) {
    const body = await response.json().catch(() => null);
    const fallback = body?.error?.reason === 'QUOTA_EXCEEDED' ? 60 * 60 : 1;
    pausedUntil = Date.now() + (Number(response.headers.get('Retry-After')) || fallback) * 1000;
  }
  if (!response.ok) {
    throw createError(503, 'Spotify answered with ' + response.status);
  }
  return response.json();
}

function trackId(text) {
  const match = TRACK_LINK.exec(text);
  return match && match[1];
}

// Returns a track's plain link without the tracking part people paste, or null for any other text.
function trackLink(text) {
  const id = trackId(text);
  return id && TRACK_URL + id;
}

function rememberSong(id, track) {
  const song = track && {
    link: TRACK_URL + id,
    title: track.name,
    artists: track.artists.map((artist) => artist.name).join(', '),
    // Spotify lists the widest first.
    image: track.album.images.at(-1)?.url || null,
  };
  songs.set(id, song);
  return song;
}

// Returns the details of every Spotify link in a list, leaving out other text and unknown songs.
async function findSongs(links) {
  const ids = [...new Set(links.map(trackId).filter(Boolean))];
  const found = new Map(ids.map((id) => [id, songs.get(id)]));
  const missing = ids.filter((id) => found.get(id) === undefined);
  const batches = [];
  for (let i = 0; i < missing.length; i += MAX_IDS) {
    batches.push(missing.slice(i, i + MAX_IDS));
  }
  await Promise.all(batches.map(async (batch) => {
    const { tracks } = await get('tracks', { ids: batch.join(',') });
    // Spotify can answer with another release of the same song, so match them up by position.
    batch.forEach((id, index) => found.set(id, rememberSong(id, tracks[index])));
  }));
  return [...found.values()].filter(Boolean);
}

async function searchSongs(text) {
  if (trackId(text)) {
    return findSongs([text]);
  }
  const key = text.toLowerCase();
  let results = searches.get(key);
  if (!results) {
    const { tracks } = await get('search', { q: text, type: 'track', limit: RESULTS });
    results = tracks.items.map((track) => rememberSong(track.id, track));
    searches.set(key, results);
  }
  return results;
}

module.exports = { trackLink, findSongs, searchSongs };
