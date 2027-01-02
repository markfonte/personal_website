import { memo, useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Tooltip,
  Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import TapVibration, { SwitchTick } from "../shared/TapVibration.jsx";
import { tick, vibrate } from "../shared/util/vibrate.js";
import { LIMITS, readResponse, weddingLoad, weddingPost } from "./api.js";
import { Rose } from "./Ornament.jsx";
import { RED_ROSE, growRose } from "./rareRoses.js";
import RoseBadge from "./RoseBadge.jsx";
import { badgeFor, nextRank } from "./roseRanks.js";
import { bordered, focusRing, tint } from "./styles.js";

const SEND_EVERY_MS = 1000;
const NEWS_MS = 4000;
const NEW_RANK_VIBRATION = [40, 60, 40, 60, 120];
// A click this soon after a touch comes from the same tap.
const SAME_TAP_MS = 500;

const BUTTON_SIZE = 148;
const RING_SIZE = 170;
const RANK_BURST = 14;
// More than can be in the air at once, however fast someone taps.
const MAX_FLOATING = 150;

const TOP_LEADERS = 5;

const SEND_ERRORS = {
  unauthorized: "You've been logged out. Reload the page and log in again.",
};

// Starts at the button's edge, because a rose behind the button looks like a slow tap.
const floatAway = keyframes`
  from {
    opacity: 1;
    transform: translate(calc(-50% + var(--drift) * var(--edge)), calc(-50% - var(--rise) * var(--edge))) scale(0.6);
  }
  30% { opacity: 1; }
  to {
    opacity: 0;
    transform: translate(calc(-50% + var(--drift)), calc(-50% - var(--rise))) rotate(var(--turn));
  }
`;

// Until the first tap, the button presses itself and lets a rose go, to show what a tap does.
const DEMO = "3s ease-out 1s infinite";

const demoPress = keyframes`
  0%, 10%, 100% { transform: none; }
  5% { transform: scale(0.92); }
`;

const demoRose = keyframes`
  0%, 5% { opacity: 0; transform: translate(-50%, calc(-50% - ${BUTTON_SIZE / 2}px)) scale(0.6); }
  6%, 30% { opacity: 1; }
  50%, 100% { opacity: 0; transform: translate(-30%, calc(-50% - 150px)) rotate(14deg); }
`;

const styles = {
  card: {
    width: "100%",
    paddingTop: "16px",
    // Lets the roses fly past the top of the card.
    overflow: "visible",
  },
  title: {
    padding: "0 16px",
    textWrap: "balance",
  },
  subheader: {
    padding: "4px 16px 0",
    textWrap: "balance",
  },
  // Lined up at the top, so the button stays put when the leaderboard grows.
  root: {
    display: "flex",
    flexDirection: { xs: "column", md: "row" },
    alignItems: { xs: "center", md: "flex-start" },
    justifyContent: "center",
    gap: { xs: "24px", md: "40px" },
    paddingTop: { md: "28px" },
    fontVariantNumeric: "tabular-nums",
  },
  play: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    width: "100%",
    maxWidth: { xs: "560px", md: "360px" },
  },
  game: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: RING_SIZE,
    height: RING_SIZE,
    // Lets most roses fade before they reach the words above.
    marginTop: { xs: "28px", md: 0 },
  },
  ring: {
    position: "absolute",
    inset: 0,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    flexDirection: "column",
    borderRadius: "50%",
    // Keeps fast taps from zooming the page on phones.
    touchAction: "manipulation",
    transition: "transform 0.12s, filter 0.2s",
    "@media (hover: hover)": { "&:hover": { filter: "brightness(0.92)" } },
    "&:active": { transform: "scale(0.92)" },
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    "&.Mui-focusVisible": { ...focusRing, outlineOffset: "3px" },
  },
  buttonLabel: {
    marginBottom: "10px",
    fontSize: "1.05rem",
    fontWeight: 500,
    lineHeight: 1.2,
  },
  demoButton: {
    animation: `${demoPress} ${DEMO}`,
    "@media (prefers-reduced-motion: reduce)": { animation: "none" },
  },
  floating: {
    position: "absolute",
    top: "50%",
    left: "50%",
    lineHeight: 0,
    pointerEvents: "none",
    animation: `${floatAway} 1.1s cubic-bezier(0.1, 0.4, 0.5, 1) forwards`,
    "@media (prefers-reduced-motion: reduce)": { display: "none" },
  },
  demoRose: {
    opacity: 0,
    animation: `${demoRose} ${DEMO}`,
  },
  sent: {
    marginBottom: "4px",
  },
  // Holds two lines, so nothing below moves while someone is tapping.
  status: {
    minHeight: "3em",
    marginTop: "8px",
    textWrap: "balance",
  },
  news: {
    fontWeight: 500,
  },
  name: {
    position: "relative",
    margin: 0,
    textAlign: "left",
  },
  leaderboard: {
    ...bordered,
    width: "100%",
    maxWidth: { xs: "560px", md: "430px" },
    overflow: "hidden",
  },
  leaderboardHeader: {
    padding: "10px 16px",
    backgroundColor: tint(0.08),
  },
  leaders: {
    margin: 0,
    padding: "8px",
    listStyle: "none",
  },
  showAll: {
    marginBottom: "10px",
  },
  leader: {
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "center",
    gap: "2px 12px",
    padding: "10px 12px",
    borderRadius: "8px",
    textAlign: "left",
  },
  mine: {
    backgroundColor: tint(0.1),
  },
  place: {
    gridRow: "span 2",
    minWidth: "1.5em",
    color: "secondary.main",
    textAlign: "center",
  },
  leaderName: {
    overflowWrap: "anywhere",
  },
  count: {
    gridRow: "span 2",
    // Leaves the longest ranks the whole row on small phones.
    "@media (max-width: 389px)": { gridRow: "auto" },
  },
  leaderRank: {
    gridColumn: 2,
    "@media (max-width: 389px)": { gridColumn: "2 / -1" },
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
    isSaved: saved?.mine > 0,
    mine: (saved?.mine ?? 0) + unsaved,
    total: (saved?.total ?? 0) + unsaved,
    leaders: saved?.leaders ?? [],
    named: choice ?? saved?.named ?? false,
    error,
    add,
    showName,
  };
}

// The top few, and the guest's own place if it's further down.
function Leaderboard({ total, leaders }) {
  const [showAll, setShowAll] = useState(false);
  const ranked = leaders.map((leader, index) => ({ ...leader, place: index + 1 }));
  const top = ranked.filter(({ place, mine }) => place <= TOP_LEADERS || mine);
  return (
    <Box sx={styles.leaderboard}>
      <Box sx={styles.leaderboardHeader}>
        <Typography variant="h6" component="h3">Leaderboard</Typography>
        <Typography variant="body2" color="textSecondary">{countRoses(total)} from everyone</Typography>
      </Box>
      <Box component="ol" sx={styles.leaders}>
        {(showAll ? ranked : top).map(({ name, roses, mine, place }) => (
          <Box component="li" key={name ?? "anonymous"} sx={[styles.leader, mine && styles.mine]}>
            <Typography component="span" variant="h6" sx={styles.place}>{place}</Typography>
            <Box component="span" sx={styles.leaderName}>
              {name ?? "Anonymous (combined)"}{mine ? " (you)" : ""}
            </Box>
            <Box component="span" sx={styles.count}>{roses.toLocaleString("en")}</Box>
            {name ? <Box component="span" sx={styles.leaderRank}><RoseBadge roses={roses} /></Box> : null}
          </Box>
        ))}
      </Box>
      {ranked.length > top.length ? (
        <Button color="secondary" onClick={() => setShowAll(!showAll)} sx={styles.showAll}>
          {showAll ? "Show fewer" : `Show all ${ranked.length}`}
        </Button>
      ) : null}
    </Box>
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
const FloatingRose = memo(function FloatingRose({ path, color }) {
  return <Box component="span" style={path} sx={[styles.floating, { color }]}><Rose size={36} /></Box>;
});

FloatingRose.propTypes = {
  path: PropTypes.objectOf(PropTypes.string).isRequired,
  color: PropTypes.oneOfType([PropTypes.string, PropTypes.func]).isRequired,
};

function progressText(roses) {
  if (roses === 0) {
    return "Send your first rose to earn a rank.";
  }
  const { left } = nextRank(roses);
  return left > 0 ? `${left.toLocaleString("en")} more to your next rank` : "That's the highest rank!";
}

// A little game: tap to send Ellie and Mark roses, for no reason at all.
export default function RoseGame() {
  const { guest } = useOutletContext();
  const { ready, isSaved, mine, total, leaders, named, error, add, showName } = useRoses();
  const [floating, setFloating] = useState([]);
  const [news, setNews] = useBriefly(NEWS_MS);
  const [rose, setRose] = useState(RED_ROSE);
  const nextId = useRef(0);
  const lastTouch = useRef(-Infinity);

  if (!ready) {
    return null;
  }

  const isDemo = floating.length === 0;

  const launch = (count, color, spread, height) => {
    const roses = Array.from({ length: count }, () => {
      const drift = between(-spread, spread);
      const rise = between(110, height);
      return {
        id: nextId.current++,
        color,
        path: {
          "--drift": `${drift}px`,
          "--rise": `${rise}px`,
          // How much of the way is behind the button.
          "--edge": `${BUTTON_SIZE / 2 / Math.hypot(drift, rise)}`,
          "--turn": `${between(-40, 40)}deg`,
        },
      };
    });
    setFloating((current) => [...current, ...roses].slice(-MAX_FLOATING));
  };

  const sendRose = () => {
    const { worth, color } = rose;
    const badge = badgeFor(mine + worth);
    const isNewRank = badge !== badgeFor(mine);
    add(worth);
    setRose(growRose());
    if (rose.news) {
      setNews(rose.news);
    } else if (isNewRank) {
      setNews({ text: `New rank: ${badge.name}!`, color: "secondary.main" });
    }
    if (worth > 1) {
      launch(worth, color, 130, 220);
      vibrate(rose.vibration);
    } else if (isNewRank) {
      launch(RANK_BURST, color, 130, 220);
      vibrate(NEW_RANK_VIBRATION);
    } else {
      launch(1, color, 50, 160);
      tick();
    }
  };

  return (
    <Card raised className="large-card" sx={styles.card}>
      <CardHeader
        className="card-header"
        title={
          <>
            Send us virtual{" "}
            {/* A little secret, so nothing hints that it's there. */}
            <Tooltip title="Why roses? Ellie's middle name is Rose." placement="top" arrow describeChild>
              <span>roses</span>
            </Tooltip>
          </>
        }
        subheader="Tap the rose as many times as you like!"
        slotProps={{
          title: { component: "h2", sx: styles.title },
          subheader: { variant: "body1", sx: styles.subheader },
        }}
      />
      <CardContent sx={styles.root}>
        <Box sx={styles.play}>
          <Box sx={[styles.game, { color: rose.color }]}>
            <CircularProgress
              aria-hidden
              enableTrackSlot
              color="inherit"
              variant="determinate"
              value={nextRank(mine).progress}
              size={RING_SIZE}
              thickness={1.4}
              sx={styles.ring}
            />
            {isDemo ? (
              <Box component="span" sx={[styles.floating, styles.demoRose]}><Rose size={36} /></Box>
            ) : null}
            {floating.map(({ id, path, color }) => <FloatingRose key={id} path={path} color={color} />)}
            <ButtonBase
              disableRipple
              aria-label="Tap to send a rose"
              // iPhones skip the click when two thumbs overlap, so a touch counts as it lifts.
              onPointerUp={(event) => {
                if (event.pointerType === "touch") {
                  lastTouch.current = event.timeStamp;
                  sendRose();
                }
              }}
              onClick={(event) => {
                if (event.timeStamp - lastTouch.current > SAME_TAP_MS) {
                  sendRose();
                }
              }}
              onKeyDown={(event) => {
                // Holding Enter would send them nonstop.
                if (event.repeat && event.key === "Enter") {
                  event.preventDefault();
                }
              }}
              sx={[
                styles.button,
                { backgroundColor: rose.color, color: rose.labelColor },
                isDemo && styles.demoButton,
              ]}
            >
              <Rose size={76} />
              <Typography component="span" sx={styles.buttonLabel}>Tap to send</Typography>
              <SwitchTick />
            </ButtonBase>
          </Box>
          <div>
            {mine > 0 ? (
              <>
                <Typography variant="h6" component="p" sx={styles.sent}>You&#39;ve sent {countRoses(mine)}</Typography>
                <RoseBadge roses={mine} />
              </>
            ) : null}
            <Typography variant="body2" component="div" color="textSecondary" sx={styles.status}>
              <Box component="span" role="status" sx={[styles.news, { color: news?.color }]}>{news?.text}</Box>
              {news ? null : progressText(mine)}
            </Typography>
          </div>
          {error ? <Alert severity="warning">{error}</Alert> : null}
          {/* Waits for the first rose to be saved, because iPhones drop a tap's tick when something clickable appears. */}
          {guest && isSaved ? (
            <FormControlLabel
              control={
                <Checkbox color="secondary" checked={named} onChange={(event) => showName(event.target.checked)} />
              }
              label={<>Show my name on the leaderboard<TapVibration /></>}
              slotProps={{ typography: { variant: "body2" } }}
              sx={styles.name}
            />
          ) : null}
        </Box>
        {leaders.length > 0 ? <Leaderboard total={total} leaders={leaders} /> : null}
      </CardContent>
    </Card>
  );
}
