// These read what Spotify's player reports. At the end of a song it still says it's playing, at its last moment.
export function isPlaying({ isPaused, position, duration }) {
  return !isPaused && position < duration;
}

// Between an album's own songs the player is buffering, and while it starts up everything is still zero.
export function hasEnded({ isPaused, isBuffering, position, duration }) {
  return !isPaused && !isBuffering && duration > 0 && position >= duration;
}
