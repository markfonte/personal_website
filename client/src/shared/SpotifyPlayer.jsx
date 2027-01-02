import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Link, Typography } from "@mui/material";
import { smoothScrollTo } from "./util/scroll.js";

const PLAYER_SCRIPT = "https://open.spotify.com/embed/iframe-api/v1";
const GIVE_UP_MS = 15000;

const styles = {
  player: {
    width: "100%",
    // Keeps the back to top button from covering the player, which Spotify doesn't allow.
    position: "relative",
    zIndex: 1201,
    borderRadius: "12px",
    backgroundColor: "action.hover",
  },
};

let playerApi;

// Waits until there's a player to show, so nobody else's browser contacts Spotify.
function loadPlayerApi() {
  playerApi ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = PLAYER_SCRIPT;
    script.onerror = () => {
      script.remove();
      playerApi = undefined;
      reject(new Error("failed"));
    };
    document.body.append(script);
  });
  return playerApi;
}

// Scrolls into view and starts the song, unless those are turned off. The normal height is the smallest one
// Spotify recommends. `onCreated` gets Spotify's controls for the player.
export default function SpotifyPlayer({ link, height = "152px", bringIntoView = true, autoPlay = true, onCreated }) {
  const playerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    let controller;
    const player = playerRef.current;
    if (bringIntoView) {
      smoothScrollTo(player, "nearest");
    }

    // Spotify's script loads another one, and doesn't tell when that fails.
    const tooLong = new Promise((_, reject) => setTimeout(reject, GIVE_UP_MS));
    Promise.race([loadPlayerApi(), tooLong])
      .then((api) => {
        if (!current) {
          return;
        }
        // Spotify swaps this element for its player, so React can't be the one to make it.
        const target = document.createElement("div");
        player.append(target);
        api.createController(target, { url: link, width: "100%", height: "100%" }, (created) => {
          controller = created;
          const frame = player.querySelector("iframe");
          frame.title = "Spotify player";
          // Otherwise a player that's far off the screen waits for someone to scroll to it.
          frame.loading = "eager";
          // Safari doesn't let this start the song, so people there press play in the player.
          if (autoPlay) {
            controller.addListener("ready", () => controller.play());
          }
          onCreated?.(controller);
        });
      })
      .catch(() => {
        if (current) {
          setFailed(true);
        }
      });

    return () => {
      current = false;
      controller?.destroy();
    };
  }, [link]);

  return failed ? (
    // Only interrupts a screen reader when someone pressed play.
    <Typography variant="body2" role={autoPlay ? "alert" : undefined} sx={{ width: "100%" }}>
      The player didn&#39;t load.{" "}
      <Link color="inherit" href={link} target="_blank" rel="noopener">
        Listen on Spotify
      </Link>
    </Typography>
  ) : (
    <Box ref={playerRef} sx={styles.player} style={{ height }} />
  );
}

SpotifyPlayer.propTypes = {
  link: PropTypes.string.isRequired,
  height: PropTypes.string,
  bringIntoView: PropTypes.bool,
  autoPlay: PropTypes.bool,
  onCreated: PropTypes.func,
};
