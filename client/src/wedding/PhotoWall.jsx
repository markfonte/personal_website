import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router";
import { Box, ButtonBase, IconButton, Tooltip } from "@mui/material";
import { FastForward, Pause, PlayArrow } from "@mui/icons-material";
import { prefersReducedMotion, scrollBehavior } from "../shared/util/scroll.js";
import PhotoViewer, { photoShape } from "./PhotoViewer.jsx";
import { columnRatio, photoColumns } from "./photoColumns.js";

const PX_PER_SECOND = 29;
const FAST_FORWARD = 15;
// Gives a swipe time to finish.
const SWIPE_REST_MS = 2500;

const styles = {
  root: {
    position: "relative",
  },
  wall: {
    // Leaves room for the wedding date on the first screen.
    height: { xs: "clamp(260px, 100svh - 370px, 440px)", sm: "clamp(300px, 100svh - 340px, 520px)" },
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
      style={{ flex: `${photo.height / photo.width} 1 0` }}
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

// Slides the wall along by itself until a guest touches it, points at it or uses the keyboard in it.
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
    // Where the wall last put itself, to tell its own scroll events from a guest's.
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

// Counts the columns that are on screen or coming up soon. The rest wait to load.
function useReach(wall) {
  const [reach, setReach] = useState(0);
  useEffect(() => {
    const view = wall.current;
    const update = () => {
      const edge = wallPosition(view) + view.clientWidth * 2.5;
      const near = [...view.firstElementChild.children].filter((column) => column.offsetLeft < edge).length;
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

export default function PhotoWall({ label, photos }) {
  const wall = useRef(null);
  const navigate = useNavigate();
  // Kept in the browser's history, so going back closes the photo instead of leaving the page.
  const open = useLocation().state?.photo;
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [fast, setFast] = useState(false);
  const columns = useMemo(() => photoColumns(photos), [photos]);
  const ordered = columns.flat();
  const start = ordered.findIndex((photo) => photo.src === open);
  const reach = useReach(wall);
  const playLabel = playing ? "Pause photos" : "Play photos";
  let speed = playing && start === -1 ? PX_PER_SECOND : 0;
  if (fast) {
    speed = PX_PER_SECOND * FAST_FORWARD;
  }
  useDrift(wall, speed);

  // A second tap while the photo fades out would go back past this page.
  const close = () => {
    if (start !== -1) {
      navigate(-1);
    }
  };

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
      <Box ref={wall} role="group" aria-label={label} sx={styles.wall} onKeyDown={handleKeyDown}>
        <Box sx={styles.track}>
          {columns.map((column, i) => (
            <Box key={column[0].src} sx={styles.column} style={{ aspectRatio: columnRatio(column) }}>
              {column.map((photo) => (
                <PhotoTile
                  key={photo.src}
                  photo={photo}
                  near={i < reach}
                  first={photo === ordered[0]}
                  onOpen={() => navigate(".", { state: { photo: photo.src } })}
                />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
      <Box sx={styles.controls}>
        <Tooltip title="Hold to fast forward" arrow disableTouchListener>
          <IconButton
            color="inherit"
            aria-label="Hold to fast forward"
            onPointerDown={(event) => {
              // Letting go counts even after the pointer slides off the button.
              event.currentTarget.setPointerCapture(event.pointerId);
              setFast(true);
            }}
            onPointerUp={() => setFast(false)}
            onPointerCancel={() => setFast(false)}
            onKeyDown={({ key }) => [" ", "Enter"].includes(key) && setFast(true)}
            onKeyUp={() => setFast(false)}
            onBlur={() => setFast(false)}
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
};
