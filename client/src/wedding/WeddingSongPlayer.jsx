import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Link, Typography } from "@mui/material";
import { smoothScrollTo } from "../shared/util/scroll.js";

const PLAYER_SCRIPT = "https://open.spotify.com/embed/iframe-api/v1";
// The smallest size Spotify recommends.
const PLAYER_HEIGHT = 152;

const styles = {
  player: {
    width: "100%",
    height: PLAYER_HEIGHT + "px",
    // Keeps the back to top button from covering the player, which Spotify doesn't allow.
    position: "relative",
    zIndex: 1201,
    borderRadius: "12px",
    backgroundColor: "action.hover",
  },
};

let playerApi;

// Waits for the first song someone plays, so nobody else's browser contacts the player.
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

export default function SongPlayer({ link }) {
  const playerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    let controller;
    const player = playerRef.current;
    smoothScrollTo(player, "nearest");

    loadPlayerApi()
      .then((api) => {
        if (!current) {
          return;
        }
        // Spotify swaps this element for its player, so React can't be the one to make it.
        const target = document.createElement("div");
        player.append(target);
        const options = { uri: "spotify:track:" + link.split("/").pop(), width: "100%", height: PLAYER_HEIGHT };
        api.createController(target, options, (created) => {
          controller = created;
          player.querySelector("iframe").title = "Spotify player";
          // Safari doesn't let this start the song, so guests there press play in the player.
          controller.addListener("ready", () => controller.play());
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
    <Typography variant="body2" role="alert" sx={{ width: "100%" }}>
      The player didn&#39;t load.{" "}
      <Link color="inherit" href={link} target="_blank" rel="noopener">
        Listen on Spotify
      </Link>
    </Typography>
  ) : (
    <Box ref={playerRef} sx={styles.player} />
  );
}

SongPlayer.propTypes = {
  link: PropTypes.string.isRequired,
};
