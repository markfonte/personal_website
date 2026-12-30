import { Fragment, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Autocomplete,
  Box,
  ClickAwayListener,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Add, Close, ExpandLess, MusicNote, OpenInNew, PlayArrow, Search } from "@mui/icons-material";
import spotifyLogoLight from "../static/logos/spotify_logo_light.svg";
import spotifyLogoDark from "../static/logos/spotify_logo_dark.svg";
import { LIMITS, weddingPost } from "./api.js";
import { smoothScrollTo } from "./scroll.js";
import SongPlayer from "./WeddingSongPlayer.jsx";
import SongTerms from "./WeddingSongTerms.jsx";

const TRACK_URL = "https://open.spotify.com/track/";
const SEARCH_DELAY_MS = 300;
// Room for the heading, the field and a full list of suggestions.
const PICKER_HEIGHT = 580;

// White in light mode, because Spotify only allows its green logo on pure white.
export const songPanel = {
  border: 1,
  borderColor: "divider",
  borderRadius: "4px",
  backgroundColor: (theme) => (theme.palette.mode === "light" ? "common.white" : "transparent"),
};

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
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
  },
  // A song's words and who asked for it sit side by side when there's room.
  text: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "4px 16px",
    flex: 1,
    minWidth: 0,
  },
  requestedBy: {
    flex: "1 1 220px",
  },
  requestRow: {
    borderTop: 1,
    borderColor: "divider",
    paddingTop: "12px",
    paddingBottom: "4px",
  },
  buttons: {
    display: "flex",
    justifyContent: "flex-end",
    // As wide as one button, so rows without any still line up.
    minWidth: "44px",
  },
  suggestionPlayer: {
    padding: "6px 16px",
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
    flex: "1 1 220px",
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
  greenLogo: {
    backgroundColor: "common.white",
    boxShadow: (theme) => `0 0 0 11px ${theme.palette.common.white}`,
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
    searching: Boolean(query) && query !== search.query,
  };
}

// Spotify only allows its green logo on pure black or white, so light mode puts white
// behind it, out to the clear space the logo needs, and dark mode gets the white logo.
export function SpotifyLogo() {
  const isDark = useTheme().palette.mode === "dark";
  return (
    <Box
      component="img"
      src={isDark ? spotifyLogoDark : spotifyLogoLight}
      alt="Spotify"
      sx={[styles.logo, !isDark && styles.greenLogo]}
    />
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

function PlayButton({ title, playing, ...props }) {
  return (
    <IconButton aria-label={(playing ? "Hide player for " : "Play ") + title} {...props}>
      {playing ? <ExpandLess /> : <PlayArrow />}
    </IconButton>
  );
}

PlayButton.propTypes = {
  title: PropTypes.string.isRequired,
  playing: PropTypes.bool.isRequired,
};

export function SongList({ songs, details, requestedBy, playing, onPlay, onRemove }) {
  return (
    <Box component="ul" sx={styles.list}>
      {songs.map((song) => {
        const isLink = isSpotifySong(song);
        const known = details[song];
        const title = isLink ? known?.title || "Song on Spotify" : song;
        return (
          <Box component="li" key={song} sx={[styles.row, onRemove && styles.removable, requestedBy && styles.requestRow]}>
            {isLink && known === undefined ? (
              <Skeleton variant="rounded" height="44px" sx={{ flex: 1 }} />
            ) : (
              <>
                <SongCover image={known?.image} />
                <Box sx={styles.text}>
                  <SongWords title={title} artists={known?.artists} link={isLink ? song : undefined} />
                  {requestedBy ? (
                    <Box sx={styles.requestedBy}>
                      {requestedBy.get(song).map((names, index) => (
                        <Typography key={index} variant="body2" color="text.secondary">
                          from {names}
                        </Typography>
                      ))}
                    </Box>
                  ) : null}
                </Box>
              </>
            )}
            <Box sx={styles.buttons}>
              {known ? (
                <PlayButton title={title} playing={song === playing} onClick={() => onPlay(song)} />
              ) : null}
              {onRemove ? (
                <IconButton aria-label={"Remove " + title} onClick={() => onRemove(song)}>
                  <Close />
                </IconButton>
              ) : null}
            </Box>
            {song === playing ? <SongPlayer link={song} /> : null}
          </Box>
        );
      })}
    </Box>
  );
}

SongList.propTypes = {
  songs: PropTypes.arrayOf(PropTypes.string).isRequired,
  details: PropTypes.objectOf(songShape).isRequired,
  // Maps each song to the names of every party that asked for it.
  requestedBy: PropTypes.instanceOf(Map),
  playing: PropTypes.string,
  onPlay: PropTypes.func.isRequired,
  onRemove: PropTypes.func,
};

function SuggestionsPaper({ children, ...props }) {
  return (
    <Paper {...props}>
      {children}
      <SongTerms />
    </Paper>
  );
}

SuggestionsPaper.propTypes = {
  children: PropTypes.node,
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

export default function SongPicker({ withHeading, songs, text, onSongsChange, onTextChange }) {
  const pickerRef = useRef(null);
  const [details, addDetails] = useSongDetails(songs, "songs/find");
  const { results, failed, searching } = useSongSearch(text);
  const [open, setOpen] = useState(false);
  // The link of the one song with a player, either a suggestion or a picked song.
  const [playing, setPlaying] = useState(null);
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
      smoothScrollTo(picker, "start");
    }
  }, [hasSuggestions]);

  // The third song turns the field off, and removing a song takes its button away.
  // Moving focus here keeps keyboard users in the same place.
  const keepFocus = () => pickerRef.current.focus({ preventScroll: true });

  const togglePlaying = (link) => setPlaying(link === playing ? null : link);

  const closeSuggestions = () => {
    setOpen(false);
    setPlaying(null);
  };

  // Focus can move to the terms, or into the player, which has no relatedTarget.
  const handleBlur = ({ currentTarget, relatedTarget }) => {
    if (open && relatedTarget && !currentTarget.contains(relatedTarget)) {
      closeSuggestions();
    }
  };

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
    <Box ref={pickerRef} tabIndex={-1} role="group" aria-label="Song requests" sx={styles.picker}>
      {withHeading ? <Typography variant="h6" component="h4">Song requests</Typography> : null}
      <ClickAwayListener mouseEvent="onMouseDown" onClickAway={() => open && closeSuggestions()}>
        <Box onBlur={handleBlur}>
          <Autocomplete
            freeSolo
            disableClearable
            // Keeps the terms next in line for the Tab key.
            disablePortal
            value={null}
            inputValue={text}
            onInputChange={(event, value, reason) => {
              if (reason === "input") {
                setPlaying(null);
                onTextChange(value);
              }
            }}
            open={open}
            onOpen={() => setOpen(true)}
            onClose={(event, reason) => {
              if (reason !== "blur") {
                closeSuggestions();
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
            slots={{ paper: SuggestionsPaper }}
            slotProps={{
              popper: { modifiers: [{ name: "flip", enabled: false }] },
              paper: { sx: { textAlign: "left" } },
              listbox: { sx: styles.suggestions },
            }}
            renderOption={({ key, ...props }, option) => (
              <Fragment key={key}>
                <Box component="li" {...props} sx={styles.row}>
                  <SongCover image={option.image} Icon={option.typed ? Add : MusicNote} />
                  <Box sx={styles.text}>
                    <SongWords title={option.typed ? `Add “${option.typed}”` : option.title} artists={option.artists} />
                  </Box>
                  {option.link ? (
                    // Keyboards and screen readers can't reach these in a suggestion, so they get them on picked songs.
                    <Box sx={styles.buttons} aria-hidden onClick={(event) => event.stopPropagation()}>
                      <PlayButton
                        title={option.title}
                        playing={option.link === playing}
                        tabIndex={-1}
                        onClick={() => togglePlaying(option.link)}
                      />
                      <IconButton
                        href={option.link}
                        target="_blank"
                        rel="noopener"
                        title="Listen on Spotify"
                        tabIndex={-1}
                      >
                        <OpenInNew fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : null}
                </Box>
                {option.link && option.link === playing ? (
                  <Box component="li" role="none" sx={styles.suggestionPlayer}>
                    <SongPlayer link={option.link} />
                  </Box>
                ) : null}
              </Fragment>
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
        </Box>
      </ClickAwayListener>
      {songs.length > 0 ? (
        <SongList
          songs={songs}
          details={details}
          playing={playing}
          onPlay={togglePlaying}
          onRemove={(removed) => {
            setPlaying(null);
            onSongsChange(songs.filter((song) => song !== removed));
            keepFocus();
          }}
        />
      ) : null}
    </Box>
  );
}

SongPicker.propTypes = {
  withHeading: PropTypes.bool.isRequired,
  songs: PropTypes.arrayOf(PropTypes.string).isRequired,
  text: PropTypes.string.isRequired,
  onSongsChange: PropTypes.func.isRequired,
  onTextChange: PropTypes.func.isRequired,
};
