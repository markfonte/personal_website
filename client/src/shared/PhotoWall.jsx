import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, ButtonBase, IconButton, Tooltip } from "@mui/material";
import { FastForward, Pause, PlayArrow } from "@mui/icons-material";
import { prefersReducedMotion, scrollBehavior } from "./util/scroll.js";
import { tick } from "./util/vibrate.js";
import PhotoViewer, { photoShape } from "./PhotoViewer.jsx";
import { columnRatio, photoColumns, shuffled } from "./photoColumns.js";
import { useOpenPhoto } from "./useOpenPhoto.js";

const PX_PER_SECOND = 29;
const FAST_FORWARD = 15;
// A press shorter than this is a tap, which moves the wall about one phone screen.
const TAP_MS = 300;
const TAP_FORWARD_MS = 800;
// Gives a swipe time to finish.
const SWIPE_REST_MS = 2500;

const styles = {
  root: {
    position: "relative",
  },
  wall: {
    containerType: "size",
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
  track: {
    display: "flex",
    gap: "4px",
    width: "max-content",
    height: "100%",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    height: "100%",
  },
  tile: {
    width: "100%",
    minHeight: 0,
    overflow: "hidden",
    backgroundColor: "divider",
    // Drawn inside, because the wall cuts off anything outside it.
    "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: "-3px" },
    "@media (hover: hover)": {
      "&:hover > img": { transform: "scale(1.04)" },
    },
  },
  photo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    // Otherwise Chrome on iPhones pops up the photo behind the fast forward button while it's held.
    pointerEvents: "none",
    opacity: 0,
    transition: "opacity 0.5s, transform 0.4s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  loaded: {
    opacity: 1,
  },
  controls: {
    position: "absolute",
    right: 0,
    bottom: 0,
    display: "flex",
    borderTopLeftRadius: "6px",
    color: "common.white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  // Keeps phones from selecting something or scrolling during a long press.
  hold: {
    touchAction: "none",
    userSelect: "none",
    WebkitTouchCallout: "none",
  },
};

function PhotoTile({ photo, near, first, onOpen }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <ButtonBase
      disableRipple
      aria-label={`Open photo: ${photo.alt}`}
      // The arrow keys move between photos, so Tab doesn't stop at every one of them.
      tabIndex={first ? 0 : -1}
      onClick={onOpen}
      // Times 100, because shares that add up to less than 1 wouldn't fill the column.
      style={{ flex: `${(100 * photo.height) / photo.width} 1 0` }}
      sx={styles.tile}
    >
      {near ? (
        <Box
          component="img"
          src={photo.small}
          alt=""
          draggable={false}
          onLoad={() => setLoaded(true)}
          sx={[styles.photo, loaded && styles.loaded]}
        />
      ) : null}
    </ButtonBase>
  );
}

PhotoTile.propTypes = {
  photo: photoShape.isRequired,
  near: PropTypes.bool.isRequired,
  first: PropTypes.bool.isRequired,
  onOpen: PropTypes.func.isRequired,
};

// Slides the wall along by itself until someone touches it, points at it or uses the keyboard in it.
function useDrift(wall, speed) {
  // Turns around at each end, and stays the same while the speed changes.
  const forward = useRef(true);
  useEffect(() => {
    if (!speed) {
      return undefined;
    }
    const view = wall.current;
    const track = view.firstElementChild;
    let animation = null;
    let timer = 0;
    let held = Boolean(view.querySelector(":focus-visible"));
    // Where the wall last put itself, to tell its own scroll events from a person's.
    let restingAt = view.scrollLeft;

    // Turns the drift into a normal scroll position, so a swipe carries on from the same spot.
    const stop = () => {
      clearTimeout(timer);
      if (animation) {
        const left = wallPosition(view);
        animation.cancel();
        animation = null;
        view.scrollLeft = left;
        restingAt = view.scrollLeft;
      }
    };

    // Moving the track is smoother than scrolling, which jumps a whole pixel at a time.
    const drift = () => {
      const end = view.scrollWidth - view.clientWidth;
      if (end <= 1) {
        return;
      }
      if (view.scrollLeft >= end - 1) {
        forward.current = false;
      } else if (view.scrollLeft <= 1) {
        forward.current = true;
      }
      restingAt = view.scrollLeft;
      const distance = forward.current ? end - restingAt : restingAt;
      animation = track.animate(
        { transform: ["none", `translateX(${forward.current ? -distance : distance}px)`] },
        { duration: (distance / speed) * 1000, fill: "forwards" },
      );
      animation.onfinish = () => {
        stop();
        drift();
      };
    };

    const resume = (delay) => {
      stop();
      if (!held) {
        timer = setTimeout(drift, delay);
      }
    };
    const hold = () => {
      held = true;
      stop();
    };
    const release = (delay) => {
      held = false;
      resume(delay);
    };

    const listeners = {
      touchstart: hold,
      touchend: () => release(SWIPE_REST_MS),
      touchcancel: () => release(SWIPE_REST_MS),
      pointerenter: (event) => event.pointerType === "mouse" && hold(),
      pointerleave: (event) => event.pointerType === "mouse" && release(0),
      keydown: hold,
      focusin: (event) => event.target.matches(":focus-visible") && hold(),
      focusout: () => release(0),
      scroll: () => view.scrollLeft !== restingAt && resume(SWIPE_REST_MS),
    };
    for (const [name, listener] of Object.entries(listeners)) {
      view.addEventListener(name, listener, { passive: true });
    }
    // Also runs once at the start.
    const observer = new ResizeObserver(() => resume(0));
    observer.observe(view);

    return () => {
      stop();
      observer.disconnect();
      for (const [name, listener] of Object.entries(listeners)) {
        view.removeEventListener(name, listener);
      }
    };
  }, [wall, speed]);
}

function wallPosition(view) {
  return view.getBoundingClientRect().left - view.firstElementChild.getBoundingClientRect().left;
}

const countColumns = (view, before) =>
  [...view.firstElementChild.children].filter((column) => column.offsetLeft < before).length;

// Counts the columns that are on screen or coming up soon. The rest wait to load.
function useReach(wall) {
  const [reach, setReach] = useState(0);
  useEffect(() => {
    const view = wall.current;
    const update = () => {
      // A wall further down the page loads nothing until someone gets close to it.
      if (view.getBoundingClientRect().top > window.innerHeight * 2) {
        return;
      }
      const near = countColumns(view, wallPosition(view) + view.clientWidth * 2.5);
      setReach((columns) => Math.max(columns, near));
    };
    update();
    // The drift doesn't send scroll events.
    const timer = setInterval(update, 250);
    view.addEventListener("scroll", update, { passive: true });
    return () => {
      clearInterval(timer);
      view.removeEventListener("scroll", update);
    };
  }, [wall]);
  return reach;
}

// Clicks for every column of photos that goes by.
function useClicks(wall, fast) {
  useEffect(() => {
    if (!fast) {
      return undefined;
    }
    const countPassed = () => countColumns(wall.current, wallPosition(wall.current));
    let passed = countPassed();
    const timer = setInterval(() => {
      const now = countPassed();
      if (now !== passed) {
        tick();
      }
      passed = now;
    }, 50);
    return () => clearInterval(timer);
  }, [wall, fast]);
}

// `oneRow` suits a few wide photos, because in two rows nearly all of them would be in view at once.
// `still` stops the wall and hides its buttons.
export default function PhotoWall({ label, photos, height, oneRow = false, still = false }) {
  const wall = useRef(null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  // "held" while the fast forward button is down, and "tapped" for a moment after a quick tap on it.
  const [fast, setFast] = useState("");
  const pressedAt = useRef(0);
  // A new order each time, so people who come back see different photos first.
  const [columns] = useState(() => photoColumns(shuffled(photos), oneRow));
  const ordered = columns.flat();
  const { start, open, close } = useOpenPhoto(ordered, label);
  const reach = useReach(wall);
  const playLabel = playing ? "Pause photos" : "Play photos";
  let speed = playing && start === -1 ? PX_PER_SECOND : 0;
  if (fast) {
    speed = PX_PER_SECOND * FAST_FORWARD;
  }
  useDrift(wall, still ? 0 : speed);
  useClicks(wall, Boolean(fast));

  useEffect(() => {
    if (fast !== "tapped") {
      return undefined;
    }
    const timer = setTimeout(() => setFast(""), TAP_FORWARD_MS);
    return () => clearTimeout(timer);
  }, [fast]);

  const press = ({ timeStamp }) => {
    pressedAt.current = timeStamp;
    setFast("held");
  };
  const letGo = ({ timeStamp }) => setFast(timeStamp - pressedAt.current < TAP_MS ? "tapped" : "");

  const handleKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      const tiles = [...wall.current.querySelectorAll("button")];
      const tile = tiles[tiles.indexOf(document.activeElement) + step];
      tile?.focus({ preventScroll: true });
      tile?.scrollIntoView({ block: "nearest", inline: "center", behavior: scrollBehavior() });
    }
  };

  return (
    <Box sx={styles.root}>
      <Box ref={wall} role="group" aria-label={label} sx={[styles.wall, { height }]} onKeyDown={handleKeyDown}>
        <Box sx={styles.track}>
          {columns.map((column, i) => (
            // With an aspect-ratio, Safari 27 adds up the photo files' own widths and leaves a long blank at the end.
            <Box key={column[0].src} sx={styles.column} style={{ width: `${100 * columnRatio(column)}cqh` }}>
              {column.map((photo) => (
                <PhotoTile
                  key={photo.src}
                  photo={photo}
                  near={i < reach}
                  first={photo === ordered[0]}
                  onOpen={() => open(photo)}
                />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
      <Box sx={styles.controls} style={{ visibility: still ? "hidden" : undefined }}>
        <Tooltip title="Fast forward" arrow disableTouchListener>
          <IconButton
            color="inherit"
            aria-label="Fast forward"
            onPointerDown={(event) => {
              // Letting go counts even after the pointer slides off the button.
              event.currentTarget.setPointerCapture(event.pointerId);
              press(event);
            }}
            onPointerUp={letGo}
            onPointerCancel={() => setFast("")}
            onKeyDown={(event) => [" ", "Enter"].includes(event.key) && !event.repeat && press(event)}
            onKeyUp={letGo}
            onBlur={() => setFast("")}
            onContextMenu={(event) => event.preventDefault()}
            sx={styles.hold}
          >
            <FastForward />
          </IconButton>
        </Tooltip>
        <Tooltip title={playLabel} arrow disableTouchListener>
          <IconButton color="inherit" aria-label={playLabel} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause /> : <PlayArrow />}
          </IconButton>
        </Tooltip>
      </Box>
      <PhotoViewer label={label} photos={ordered} start={start} onClose={close} />
    </Box>
  );
}

PhotoWall.propTypes = {
  label: PropTypes.string.isRequired,
  photos: PropTypes.arrayOf(photoShape).isRequired,
  height: PropTypes.object.isRequired,
  oneRow: PropTypes.bool,
  still: PropTypes.bool,
};
