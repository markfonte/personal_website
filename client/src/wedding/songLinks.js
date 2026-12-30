const TRACK_URL = "https://open.spotify.com/track/";

export function isSpotifySong(song) {
  return song.startsWith(TRACK_URL);
}

// Turns a pasted Spotify link into the song's plain one, which its title and cover are looked up by.
export function plainSong(text) {
  const [, id] = /^https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/(\w{22})\b/.exec(text) || [];
  return id ? TRACK_URL + id : text;
}
