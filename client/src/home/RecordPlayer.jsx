import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { keyframes } from "@emotion/react";
import { Box, ButtonBase, Link, Typography } from "@mui/material";
import { MusicNote } from "@mui/icons-material";
import SitePrivacy from "../shared/SitePrivacy.jsx";
import SpotifyLogo, { songPanel } from "../shared/SpotifyLogo.jsx";
import SpotifyPlayer from "../shared/SpotifyPlayer.jsx";
import SpotifyTerms from "../shared/SpotifyTerms.jsx";
import TapVibration from "../shared/TapVibration.jsx";
import { focusRing } from "../shared/styles.js";
import { scrollBehavior, smoothScrollTo } from "../shared/util/scroll.js";
import { hasEnded, isPlaying } from "./playback.js";

const COVER_LOOKUP = "https://open.spotify.com/oembed?url=";

// Room for the covers next to the narrowest player Spotify supports, which is 280px.
const WIDE = "@container (min-width: 586px)";

// The size Spotify recommends for albums. Its player for a single song doesn't get any taller than this.
const PLAYER_HEIGHT = "352px";

// Albums go on to their own next song within a quarter of a second, even on a slow connection.
const NEXT_RECORD_MS = 1000;

const spin = keyframes`
  to { rotate: 360deg; }
`;

const styles = {
  wrapper: {
    containerType: "inline-size",
  },
  panel: {
    borderRadius: "12px",
    // Keeps the white behind the logo off the rounded corner.
    overflow: "hidden",
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    [WIDE]: {
      gridTemplateColumns: "minmax(0, 1fr) 264px",
      gap: "16px",
      padding: "12px",
    },
  },
  player: {
    display: "grid",
    placeItems: "center",
    minHeight: PLAYER_HEIGHT,
  },
  // When an album goes on to its next song, Spotify's player scrolls the page to itself. Taking it out of the
  // layout while it's off the screen prevents that, and the music keeps playing.
  offScreen: {
    "& iframe": { display: "none" },
  },
  // One row to swipe through on phones, and a grid next to the player when there's room.
  covers: {
    position: "relative",
    display: "flex",
    gap: "8px",
    margin: 0,
    padding: "12px",
    overflowX: "auto",
    listStyle: "none",
    [WIDE]: {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      alignContent: "space-between",
      padding: 0,
      overflow: "visible",
    },
  },
  record: {
    // These widths cut off the last cover in view, which shows there are more.
    flex: "0 0 25cqw",
    "@container (min-width: 460px)": { flexBasis: "20cqw" },
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  sleeve: {
    // Leaves room for the record to slide out.
    width: "90%",
    aspectRatio: "1",
    borderRadius: "4px",
    "&.Mui-focusVisible": focusRing,
  },
  // Slides out from behind a cover: a little when someone points at it, and further once it's picked.
  disc: {
    position: "absolute",
    inset: "3%",
    borderRadius: "50%",
    background: `
      radial-gradient(circle, transparent 60%, #000 61% 63%, transparent 64%),
      conic-gradient(#111, #777 8%, #111 16% 50%, #777 58%, #111 66%)
    `,
    transition: "translate 0.3s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  peeking: {
    "@media (hover: hover)": { "button:hover > &": { translate: "8%" } },
  },
  out: {
    translate: "16%",
  },
  spinning: {
    animation: `${spin} 2.5s linear infinite`,
    "@media (prefers-reduced-motion: reduce)": { animation: "none" },
  },
  cover: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: "100%",
    height: "100%",
    borderRadius: "4px",
    color: "grey.700",
    backgroundColor: "grey.400",
    // Nothing may be on top of it, so a tap goes through to the vibration behind it.
    pointerEvents: "none",
  },
  title: {
    paddingTop: "6px",
    lineHeight: 1.3,
    overflowWrap: "anywhere",
  },
  logo: {
    // With the row's own padding, leaves the clear space the logo needs around it.
    padding: "4px 0",
  },
};

// Spotify's rules for covers: use its own picture, whole, with nothing on top, next to a link to the record.
function Cover({ title, link, isAlbum, load, picked, playing, onPick }) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!load) {
      return undefined;
    }
    let current = true;
    fetch(COVER_LOOKUP + encodeURIComponent(link))
      .then((response) => response.json())
      .then((data) => current && setImage(data.thumbnail_url))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [load, link]);

  return (
    <Box component="li" sx={styles.record}>
      <ButtonBase
        disableRipple
        aria-label={(playing ? "Pause " : "Play ") + title}
        aria-current={picked}
        // People double-click songs in Spotify, and here the second click would pause it again.
        onClick={(event) => event.detail < 2 && onPick()}
        sx={styles.sleeve}
      >
        <Box sx={[styles.disc, picked ? styles.out : styles.peeking, playing && styles.spinning]} />
        <TapVibration />
        {image ? (
          <Box component="img" src={image} alt="" sx={styles.cover} />
        ) : (
          <Box sx={styles.cover}>
            <MusicNote />
          </Box>
        )}
      </ButtonBase>
      <Link
        href={link}
        target="_blank"
        rel="noopener"
        aria-label={title + " on Spotify"}
        color="inherit"
        underline="hover"
        variant="caption"
        sx={[styles.title, picked && { fontWeight: "bold" }]}
      >
        {title}
      </Link>
      {isAlbum ? <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.3 }}>Album</Typography> : null}
    </Box>
  );
}

const recordShape = {
  title: PropTypes.string.isRequired,
  link: PropTypes.string.isRequired,
  isAlbum: PropTypes.bool,
};

Cover.propTypes = {
  ...recordShape,
  load: PropTypes.bool.isRequired,
  picked: PropTypes.bool.isRequired,
  playing: PropTypes.bool.isRequired,
  onPick: PropTypes.func.isRequired,
};

// Spotify's player with a shelf of records to put in it. It opens with the first one, ready to play,
// and when a record ends, the next one starts.
export default function RecordPlayer({ artist, artistLink, records, playing, onPlayingChange }) {
  const root = useRef(null);
  const player = useRef(null);
  const covers = useRef(null);
  const controller = useRef(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [picked, setPicked] = useState(0);
  // Every record gets a fresh player. Only the first one waits for someone to press play.
  const [turn, setTurn] = useState(0);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);

  // Nothing loads from Spotify until someone scrolls close to it.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // A busy browser hands over several changes at once, with the newest last.
        if (entries.at(-1).isIntersecting) {
          observer.disconnect();
          setNear(true);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setInView(entries.at(-1).isIntersecting));
    observer.observe(player.current);
    return () => observer.disconnect();
  }, []);

  // On phones, moves the picked cover to the middle of the row.
  useEffect(() => {
    const cover = covers.current.children[picked];
    const left = cover.offsetLeft - (covers.current.clientWidth - cover.offsetWidth) / 2;
    covers.current.scrollTo({ left, behavior: scrollBehavior() });
  }, [picked]);

  const play = (i) => {
    controller.current = null;
    setPicked(i);
    setTurn(turn + 1);
    setStarted(false);
    setEnded(false);
    onPlayingChange(false);
  };

  useEffect(() => {
    if (!ended || picked === records.length - 1) {
      return undefined;
    }
    const timer = setTimeout(() => play(picked + 1), NEXT_RECORD_MS);
    return () => clearTimeout(timer);
  }, [ended, picked]);

  // Until it has played it stays, or scrolling to it would show an empty box for a moment.
  const isAlbumAway = started && records[picked].isAlbum && !inView;

  const handleCreated = (created) => {
    created.addListener("ready", () => {
      controller.current = created;
    });
    created.addListener("playback_started", () => setStarted(true));
    created.addListener("playback_update", ({ data }) => {
      onPlayingChange(isPlaying(data));
      setEnded(hasEnded(data));
    });
  };

  const pick = (i) => {
    if (i === picked && controller.current) {
      controller.current.togglePlay();
      return;
    }
    smoothScrollTo(player.current, "nearest");
    play(i);
  };

  return (
    <Box ref={root} sx={styles.wrapper}>
      <Box sx={[songPanel, styles.panel]}>
        <Box sx={styles.layout}>
          <Box ref={player} sx={[styles.player, isAlbumAway && styles.offScreen]}>
            {near ? (
              <SpotifyPlayer
                key={turn}
                link={records[picked].link}
                height={PLAYER_HEIGHT}
                bringIntoView={false}
                autoPlay={turn > 0}
                onCreated={handleCreated}
              />
            ) : null}
          </Box>
          <Box component="ul" ref={covers} sx={styles.covers}>
            {records.map((record, i) => (
              <Cover
                key={record.link}
                {...record}
                load={near}
                picked={i === picked}
                playing={playing && i === picked}
                onPick={() => pick(i)}
              />
            ))}
          </Box>
        </Box>
        <SpotifyTerms
          owner="By using this player, you agree to these terms. I run this site and I'm responsible for it."
          privacy={<SitePrivacy />}
        >
          <Link
            href={artistLink}
            target="_blank"
            rel="noopener"
            aria-label={artist + " on Spotify"}
            sx={styles.logo}
          >
            <SpotifyLogo />
          </Link>
        </SpotifyTerms>
      </Box>
    </Box>
  );
}

RecordPlayer.propTypes = {
  artist: PropTypes.string.isRequired,
  artistLink: PropTypes.string.isRequired,
  records: PropTypes.arrayOf(PropTypes.shape(recordShape)).isRequired,
  playing: PropTypes.bool.isRequired,
  onPlayingChange: PropTypes.func.isRequired,
};
