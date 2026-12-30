import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  ButtonBase,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  Tooltip,
  Typography,
} from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import { keyframes } from "@emotion/react";
import { accordionPanel } from "./accordionPanel.js";
import { LIMITS, readResponse, weddingLoad, weddingPost } from "./api.js";
import { Rose } from "./Ornament.jsx";
import { nextTitle, titleFor } from "./roseTitles.js";
import { focusRing, tint } from "./styles.js";

const SEND_EVERY_MS = 1000;
const NEWS_MS = 4000;
const BLUE_MS = 1500;

const BLUE_ROSE_CHANCE = 1 / 50;
const BLUE_ROSE_WORTH = 10;

const BUTTON_SIZE = 120;
const RING_SIZE = 140;
const TITLE_BURST = 14;
// More than can be in the air at once, however fast someone taps.
const MAX_FLOATING = 150;

const SEND_ERRORS = {
  unauthorized: "You've been logged out. Reload the page and log in again.",
};

const floatAway = keyframes`
  from { opacity: 1; transform: translate(-50%, -50%) scale(0.6); }
  60% { opacity: 1; }
  to {
    opacity: 0;
    transform: translate(calc(-50% + var(--drift)), calc(-50% - var(--rise))) rotate(var(--turn));
  }
`;

const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    fontVariantNumeric: "tabular-nums",
  },
  game: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: RING_SIZE,
    height: RING_SIZE,
    color: "secondary.main",
    transition: "color 0.3s",
  },
  // Everything in the game takes its color from here.
  blue: {
    color: ({ palette }) => (palette.mode === "light" ? "#2F6DB5" : "#9CC4F5"),
  },
  ring: {
    position: "absolute",
    inset: 0,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: "50%",
    backgroundColor: "currentcolor",
    // Keeps fast taps from zooming the page on phones.
    touchAction: "manipulation",
    transition: "transform 0.12s, filter 0.2s",
    "@media (hover: hover)": { "&:hover": { filter: "brightness(0.92)" } },
    "&:active": { transform: "scale(0.92)" },
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    "&.Mui-focusVisible": { ...focusRing, outlineOffset: "3px" },
    "& > svg": { color: "secondary.contrastText" },
  },
  floating: {
    position: "absolute",
    top: "50%",
    left: "50%",
    lineHeight: 0,
    pointerEvents: "none",
    animation: `${floatAway} 1.3s ease-out forwards`,
    "@media (prefers-reduced-motion: reduce)": { display: "none" },
  },
  // Holds two lines, so nothing below moves while someone is tapping.
  status: {
    minHeight: "3em",
    textWrap: "balance",
  },
  accent: {
    display: "block",
    color: "secondary.main",
    fontWeight: 500,
  },
  name: {
    margin: 0,
    textAlign: "left",
  },
  line: {
    display: "block",
  },
  leaders: {
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  leader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "10px 12px",
    borderRadius: "8px",
    textAlign: "left",
  },
  mine: {
    backgroundColor: tint(0.1),
  },
  rank: {
    minWidth: "1.5em",
    color: "secondary.main",
    textAlign: "center",
  },
  leaderName: {
    flex: 1,
    minWidth: 0,
    overflowWrap: "anywhere",
  },
};

function countRoses(count) {
  return `${count.toLocaleString("en")} ${count === 1 ? "rose" : "roses"}`;
}

function isWaiting({ count, named }) {
  return count > 0 || named !== undefined;
}

function between(min, max) {
  return min + Math.random() * (max - min);
}

// Goes back to null on its own after a while.
function useBriefly(ms) {
  const [value, setValue] = useState(null);
  useEffect(() => {
    if (value === null) {
      return undefined;
    }
    const timer = setTimeout(() => setValue(null), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return [value, setValue];
}

// Counts each rose right away and sends them together about once a second, so tapping stays quick.
function useRoses() {
  const [saved, setSaved] = useState(null);
  const [unsaved, setUnsaved] = useState(0);
  const [choice, setChoice] = useState();
  const [error, setError] = useState("");
  // What still has to be sent. The name is only in there once the guest shows or hides it.
  const outbox = useRef({ count: 0, named: undefined, sending: false, timer: undefined });

  const send = useCallback(() => {
    const box = outbox.current;
    const count = Math.min(box.count, LIMITS.roses);
    const { named } = box;
    clearTimeout(box.timer);
    Object.assign(box, { count: box.count - count, named: undefined, sending: true, timer: undefined });
    // Still goes through if the guest is just leaving the page.
    weddingPost("roses", { count, named }, { keepalive: true })
      .then(readResponse)
      .then((data) => {
        setSaved(data);
        setUnsaved((current) => current - count);
        setChoice(box.named);
        setError("");
        if (isWaiting(box)) {
          box.timer = setTimeout(send, SEND_EVERY_MS);
        }
      })
      .catch((err) => {
        box.count += count;
        box.named ??= named;
        setError(SEND_ERRORS[err.message] || "Your latest roses haven't reached us yet. Send another to try again.");
      })
      .finally(() => {
        box.sending = false;
      });
  }, []);

  useEffect(() => {
    const abortController = new window.AbortController();
    weddingLoad("roses", abortController.signal)
      .then(setSaved)
      // The RSVP is fine without the game.
      .catch(() => {});
    return () => abortController.abort();
  }, []);

  useEffect(() => {
    const sendRest = () => {
      if (isWaiting(outbox.current)) {
        send();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        sendRest();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      sendRest();
    };
  }, [send]);

  const add = (count) => {
    const box = outbox.current;
    box.count += count;
    setUnsaved((current) => current + count);
    if (!box.sending) {
      box.timer ??= setTimeout(send, SEND_EVERY_MS);
    }
  };

  const showName = (show) => {
    outbox.current.named = show;
    setChoice(show);
    // Otherwise it goes next, so an older choice can't arrive last and win.
    if (!outbox.current.sending) {
      send();
    }
  };

  return {
    ready: saved !== null,
    mine: (saved?.mine ?? 0) + unsaved,
    total: (saved?.total ?? 0) + unsaved,
    leaders: saved?.leaders ?? [],
    named: choice ?? saved?.named ?? false,
    error,
    add,
    showName,
  };
}

function Leaderboard({ total, leaders }) {
  const id = useId();
  return (
    <Accordion disableGutters elevation={0} sx={accordionPanel}>
      <AccordionSummary id={`${id}-total`} aria-controls={`${id}-leaders`} expandIcon={<ExpandMore />}>
        <span>
          <Typography component="span" variant="h6" sx={styles.line}>{countRoses(total)} from everyone</Typography>
          <Typography component="span" variant="body2" color="text.secondary">Leaderboard</Typography>
        </span>
      </AccordionSummary>
      <AccordionDetails>
        <Box component="ol" sx={styles.leaders}>
          {leaders.map(({ name, roses, mine }, index) => (
            <Box component="li" key={name ?? "anonymous"} sx={[styles.leader, mine && styles.mine]}>
              <Typography component="span" variant="h6" sx={styles.rank}>{index + 1}</Typography>
              <Box component="span" sx={styles.leaderName}>
                {name ?? "Anonymous (combined)"}{mine ? " (you)" : ""}
                {name ? (
                  <Typography component="span" variant="body2" color="text.secondary" sx={styles.line}>
                    {titleFor(roses)}
                  </Typography>
                ) : null}
              </Box>
              <span>{roses.toLocaleString("en")}</span>
            </Box>
          ))}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

Leaderboard.propTypes = {
  total: PropTypes.number.isRequired,
  leaders: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string,
    roses: PropTypes.number.isRequired,
    mine: PropTypes.bool.isRequired,
  })).isRequired,
};

// Remembered, so a tap doesn't redraw the ones already in the air.
const FloatingRose = memo(function FloatingRose({ path }) {
  return <Box component="span" style={path} sx={styles.floating}><Rose size={36} /></Box>;
});

FloatingRose.propTypes = {
  path: PropTypes.objectOf(PropTypes.string).isRequired,
};

function Progress({ roses }) {
  if (roses === 0) {
    return "Tap the rose to send one, or as many as you like.";
  }
  const { left } = nextTitle(roses);
  return (
    <>
      <Box component="span" sx={styles.accent}>{titleFor(roses)}</Box>
      {left > 0 ? `${left.toLocaleString("en")} more to your next title` : "That's the last title!"}
    </>
  );
}

Progress.propTypes = {
  roses: PropTypes.number.isRequired,
};

// A little game: tap to send Ellie and Mark roses, for no reason at all.
export default function RoseGame() {
  const { guest } = useOutletContext();
  const { ready, mine, total, leaders, named, error, add, showName } = useRoses();
  const [floating, setFloating] = useState([]);
  const [news, setNews] = useBriefly(NEWS_MS);
  const [blue, setBlue] = useBriefly(BLUE_MS);
  const nextId = useRef(0);

  if (!ready) {
    return null;
  }

  const launch = (count, spread, height) => {
    const roses = Array.from({ length: count }, () => ({
      id: nextId.current++,
      path: {
        "--drift": `${between(-spread, spread)}px`,
        "--rise": `${between(90, height)}px`,
        "--turn": `${between(-40, 40)}deg`,
      },
    }));
    setFloating((current) => [...current, ...roses].slice(-MAX_FLOATING));
  };

  const sendRose = () => {
    // Once one turns up, every tap sends more until the blue fades.
    const isBlue = blue || Math.random() < BLUE_ROSE_CHANCE;
    const count = isBlue ? BLUE_ROSE_WORTH : 1;
    const title = titleFor(mine + count);
    const isNewTitle = title !== titleFor(mine);
    add(count);
    if (isBlue && !blue) {
      setBlue(true);
      setNews(`A blue rose! They don't grow in nature, so it counts as ${BLUE_ROSE_WORTH}.`);
    } else if (isNewTitle) {
      setNews(`New title: ${title}!`);
    }
    if (isBlue) {
      launch(BLUE_ROSE_WORTH, 120, 200);
    } else if (isNewTitle) {
      launch(TITLE_BURST, 120, 200);
    } else {
      launch(1, 50, 140);
    }
  };

  return (
    <>
      <Divider />
      <Box sx={styles.root}>
        <Typography variant="h5" component="h4">
          Send us a{" "}
          {/* A little secret, so nothing hints that it's there. */}
          <Tooltip title="Why roses? Ellie's middle name is Rose." placement="top" arrow describeChild>
            <span>rose</span>
          </Tooltip>
        </Typography>
        <Box sx={[styles.game, blue && styles.blue]}>
          <CircularProgress
            aria-hidden
            enableTrackSlot
            color="inherit"
            variant="determinate"
            value={nextTitle(mine).progress}
            size={RING_SIZE}
            thickness={1.4}
            sx={styles.ring}
          />
          {floating.map(({ id, path }) => <FloatingRose key={id} path={path} />)}
          <ButtonBase
            disableRipple
            aria-label="Send a rose"
            onClick={sendRose}
            onKeyDown={(event) => {
              // Holding Enter would send them nonstop.
              if (event.repeat && event.key === "Enter") {
                event.preventDefault();
              }
            }}
            sx={styles.button}
          >
            <Rose size={72} />
          </ButtonBase>
        </Box>
        <div>
          {mine > 0 ? (
            <Typography variant="h6" component="p">You&#39;ve sent {countRoses(mine)}</Typography>
          ) : null}
          <Typography variant="body2" component="div" color="text.secondary" sx={styles.status}>
            <Box component="span" role="status" sx={styles.accent}>{news}</Box>
            {news ? null : <Progress roses={mine} />}
          </Typography>
        </div>
        {error ? <Alert severity="warning">{error}</Alert> : null}
        {guest && mine > 0 ? (
          <FormControlLabel
            control={
              <Checkbox color="secondary" checked={named} onChange={(event) => showName(event.target.checked)} />
            }
            label={`Show my name (${guest.name}) instead of Anonymous`}
            slotProps={{ typography: { variant: "body2" } }}
            sx={styles.name}
          />
        ) : null}
        {total > 0 ? <Leaderboard total={total} leaders={leaders} /> : null}
      </Box>
    </>
  );
}
