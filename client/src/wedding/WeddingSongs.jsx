import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Autocomplete,
  Box,
  IconButton,
  InputAdornment,
  Link,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Add, Close, MusicNote, Search } from "@mui/icons-material";
import spotifyLogoLight from "../static/logos/spotify_logo_light.svg";
import spotifyLogoDark from "../static/logos/spotify_logo_dark.svg";
import { LIMITS, weddingPost } from "./api.js";

const TRACK_URL = "https://open.spotify.com/track/";
const SEARCH_DELAY_MS = 300;
// Room for the heading, the field and a full list of suggestions.
const PICKER_HEIGHT = 540;

const styles = {
  picker: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    scrollMarginTop: "16px",
    outline: "none",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
    textAlign: "left",
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  // Keeps a song and its remove button together on wide screens.
  removable: {
    border: 1,
    borderColor: "divider",
    borderRadius: "4px",
    padding: "6px",
  },
  cover: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "44px",
    height: "44px",
    flexShrink: 0,
    borderRadius: "4px",
  },
  noCover: {
    backgroundColor: "action.hover",
    color: "text.secondary",
  },
  words: {
    flexGrow: 1,
    minWidth: 0,
    overflowWrap: "anywhere",
    lineHeight: 1.3,
  },
  // The page scrolls instead, so every suggestion can be seen at once.
  suggestions: {
    maxHeight: "none",
  },
  // Spotify's rules: at least 70px wide, with clear space around it of half the icon's height.
  logo: {
    display: "block",
    width: "76px",
    height: "21px",
  },
};

const songShape = PropTypes.shape({
  link: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  artists: PropTypes.string.isRequired,
  image: PropTypes.string,
});

function isSpotifySong(song) {
  return song.startsWith(TRACK_URL);
}

function postForSongs(path, body) {
  return weddingPost(path, body).then((response) => {
    if (!response.ok) {
      throw new Error("failed");
    }
    return response.json();
  }).then((data) => data.songs);
}

// Songs are saved as links, so their details are looked up each time.
// A link maps to null when there is nothing to show for it, and is missing while it loads.
export function useSongDetails(songs, path) {
  const [details, setDetails] = useState({});
  const missing = songs.filter((song) => isSpotifySong(song) && details[song] === undefined).join("\n");

  useEffect(() => {
    if (!missing) {
      return undefined;
    }
    let current = true;
    const links = missing.split("\n");
    postForSongs(path, { links })
      .catch(() => [])
      .then((found) => {
        if (current) {
          setDetails((known) => ({
            ...known,
            ...Object.fromEntries(links.map((link) => [link, null])),
            ...Object.fromEntries(found.map((song) => [song.link, song])),
          }));
        }
      });
    return () => {
      current = false;
    };
  }, [missing, path]);

  const addDetails = (song) => setDetails((known) => ({ ...known, [song.link]: song }));
  return [details, addDetails];
}

function useSongSearch(text) {
  const query = text.trim();
  const [search, setSearch] = useState({ query: "", results: [], failed: false });

  useEffect(() => {
    if (!query) {
      return undefined;
    }
    let current = true;
    const timer = setTimeout(() => {
      postForSongs("songs/search", { text: query })
        .then((results) => ({ query, results, failed: false }))
        .catch(() => ({ query, results: [], failed: true }))
        .then((next) => {
          if (current) {
            setSearch(next);
          }
        });
    }, SEARCH_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Earlier results stay up while someone keeps typing the same song.
  const related = query.startsWith(search.query);
  return {
    results: related ? search.results : [],
    failed: related && search.failed,
    searching: query !== search.query,
  };
}

// Spotify only allows its green logo on black or white, so dark mode gets the white one.
export function SpotifyLogo() {
  const isDark = useTheme().palette.mode === "dark";
  return (
    <Box component="img" src={isDark ? spotifyLogoDark : spotifyLogoLight} alt="Spotify" sx={styles.logo} />
  );
}

function SongWords({ title, artists, link }) {
  return (
    <Box sx={styles.words}>
      <Typography variant="body1" sx={{ lineHeight: "inherit" }}>
        {link ? (
          <Link color="inherit" href={link} target="_blank" rel="noopener">
            {title}
          </Link>
        ) : title}
      </Typography>
      {artists ? (
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: "inherit" }}>
          {artists}
        </Typography>
      ) : null}
    </Box>
  );
}

SongWords.propTypes = {
  title: PropTypes.string.isRequired,
  artists: PropTypes.string,
  link: PropTypes.string,
};

function SongCover({ image, Icon = MusicNote }) {
  return image ? (
    <Box component="img" src={image} alt="" sx={styles.cover} />
  ) : (
    <Box sx={[styles.cover, styles.noCover]}>
      <Icon fontSize="small" />
    </Box>
  );
}

SongCover.propTypes = {
  image: PropTypes.string,
  Icon: PropTypes.elementType,
};

export function SongList({ songs, details, onRemove }) {
  return (
    <Box component="ul" sx={styles.list}>
      {songs.map((song) => {
        const isLink = isSpotifySong(song);
        const known = details[song];
        const title = isLink ? known?.title || "Song on Spotify" : song;
        return (
          <Box component="li" key={song} sx={[styles.row, onRemove && styles.removable]}>
            {isLink && known === undefined ? (
              <Skeleton variant="rounded" width="100%" height="44px" />
            ) : (
              <>
                <SongCover image={known?.image} />
                <SongWords title={title} artists={known?.artists} link={isLink ? song : undefined} />
              </>
            )}
            {onRemove ? (
              <IconButton aria-label={"Remove " + title} onClick={() => onRemove(song)}>
                <Close />
              </IconButton>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}

SongList.propTypes = {
  songs: PropTypes.arrayOf(PropTypes.string).isRequired,
  details: PropTypes.objectOf(songShape).isRequired,
  onRemove: PropTypes.func,
};

function helperText(count, failed) {
  if (count >= LIMITS.songs) {
    return `That's all ${LIMITS.songs}. Remove one to pick another.`;
  }
  if (failed) {
    return "Song search isn't working right now, but you can still type a song and add it.";
  }
  return count > 0 ? `You can add ${LIMITS.songs - count} more.` : `Add up to ${LIMITS.songs} songs.`;
}

export default function SongPicker({ songs, text, onSongsChange, onTextChange }) {
  const pickerRef = useRef(null);
  const [details, addDetails] = useSongDetails(songs, "songs/find");
  const { results, failed, searching } = useSongSearch(text);
  const typed = text.trim();
  const full = songs.length >= LIMITS.songs;
  const options = results.filter((song) => !songs.includes(song.link));
  if (typed && (options.length > 0 || !searching)) {
    options.push({ typed });
  }

  // Suggestions always open below the field, so scroll it up when they wouldn't fit.
  const hasSuggestions = options.length > 0;
  useEffect(() => {
    const picker = pickerRef.current;
    if (hasSuggestions && window.visualViewport.height - picker.getBoundingClientRect().top < PICKER_HEIGHT) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      picker.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [hasSuggestions]);

  // The third song turns the field off, and removing a song takes its button away.
  // Moving focus here keeps keyboard users in the same place.
  const keepFocus = () => pickerRef.current.focus({ preventScroll: true });

  // Pressing Enter without choosing a suggestion passes the typed text itself.
  const handleAdd = (event, choice) => {
    if (!choice) {
      return;
    }
    const option = typeof choice === "string" ? { typed: choice.trim() } : choice;
    const song = option.link || option.typed;
    if (option.link) {
      addDetails(option);
    }
    if (song && !songs.includes(song)) {
      onSongsChange([...songs, song]);
      if (songs.length + 1 >= LIMITS.songs) {
        keepFocus();
      }
    }
    onTextChange("");
  };

  return (
    <Box ref={pickerRef} tabIndex={-1} role="group" aria-labelledby="song-requests" sx={styles.picker}>
      <Typography variant="h6" component="h3" id="song-requests">
        Song requests (optional)
      </Typography>
      <Autocomplete
        freeSolo
        disableClearable
        value={null}
        inputValue={text}
        onInputChange={(event, value, reason) => {
          if (reason === "input") {
            onTextChange(value);
          }
        }}
        onChange={handleAdd}
        options={options}
        filterOptions={(all) => all}
        getOptionLabel={(option) => option.title || option.typed || option}
        getOptionKey={(option) => option.link || "typed"}
        loading={searching}
        loadingText="Searching…"
        disabled={full}
        slotProps={{
          popper: { modifiers: [{ name: "flip", enabled: false }] },
          listbox: { sx: styles.suggestions },
        }}
        renderOption={({ key, ...props }, option) => (
          <Box component="li" key={key} {...props} sx={styles.row}>
            <SongCover image={option.image} Icon={option.typed ? Add : MusicNote} />
            <SongWords title={option.typed ? `Add “${option.typed}”` : option.title} artists={option.artists} />
          </Box>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Search for a song"
            placeholder={full ? "" : "Title, artist or link"}
            helperText={helperText(songs.length, failed)}
            onKeyDown={(event) => {
              // Enter adds the song here. It shouldn't send the whole RSVP too.
              if (event.key === "Enter") {
                event.preventDefault();
              }
            }}
            slotProps={{
              ...params.slotProps,
              htmlInput: { ...params.slotProps.htmlInput, maxLength: LIMITS.song },
              // Read out as it changes, and readable when the field is off.
              formHelperText: { "aria-live": "polite", disabled: false },
              input: {
                ...params.slotProps.input,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <SpotifyLogo />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      />
      {songs.length > 0 ? (
        <SongList
          songs={songs}
          details={details}
          onRemove={(removed) => {
            onSongsChange(songs.filter((song) => song !== removed));
            keepFocus();
          }}
        />
      ) : null}
    </Box>
  );
}

SongPicker.propTypes = {
  songs: PropTypes.arrayOf(PropTypes.string).isRequired,
  text: PropTypes.string.isRequired,
  onSongsChange: PropTypes.func.isRequired,
  onTextChange: PropTypes.func.isRequired,
};
