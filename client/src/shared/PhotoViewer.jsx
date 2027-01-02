import { useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Dialog, DialogTitle, IconButton, Typography } from "@mui/material";
import { ChevronLeft, ChevronRight, Close } from "@mui/icons-material";
import { usePhotoTouch } from "./usePhotoTouch.js";
import { tick } from "./util/vibrate.js";

const BACKGROUND = "#160D0F";
const BAR = "56px";
// A phone on its side is too short for bars around the photo, so they go on top of it.
const SIDEWAYS = "@media (orientation: landscape) and (max-height: 500px)";

const styles = {
  paper: {
    color: "common.white",
    backgroundColor: BACKGROUND,
    backgroundImage: "none",
    "--bars": `2 * ${BAR}`,
    [SIDEWAYS]: { "--bars": "0px" },
  },
  row: {
    display: "flex",
    flex: 1,
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    touchAction: "pan-x pinch-zoom",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
  slide: {
    flex: "0 0 100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "clip",
    scrollSnapAlign: "start",
    scrollSnapStop: "always",
  },
  photo: {
    display: "block",
    // Shows the small copy until the full photo loads.
    backgroundSize: "cover",
  },
  bar: {
    flex: `0 0 ${BAR}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    [SIDEWAYS]: {
      position: "absolute",
      zIndex: 1,
      width: "100%",
      height: BAR,
      "&:first-of-type": { top: 0, backgroundImage: `linear-gradient(${BACKGROUND}CC, ${BACKGROUND}99 60%, transparent)` },
      "&:last-of-type": { bottom: 0, backgroundImage: `linear-gradient(transparent, ${BACKGROUND}99 40%, ${BACKGROUND}CC)` },
      // Swipes go through to the photo.
      pointerEvents: "none",
      "& > button": { pointerEvents: "auto" },
    },
  },
  title: {
    flex: 1,
    padding: "0 0 0 16px",
    fontSize: "1rem",
    fontWeight: 400,
  },
  close: {
    marginRight: "8px",
  },
  count: {
    minWidth: "5em",
    textAlign: "center",
  },
};

export const photoShape = PropTypes.shape({
  src: PropTypes.string.isRequired,
  // A smaller copy, for the wall.
  small: PropTypes.string.isRequired,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  alt: PropTypes.string.isRequired,
  // Shown above the photo, instead of the label for all of them.
  title: PropTypes.string,
  maxWidth: PropTypes.number,
});

function Slides({ label, photos, start, onClose }) {
  const [first] = useState(start);
  const [shown, setShown] = useState(start);
  const row = useRef(null);

  const show = (index, behavior) => {
    row.current.scrollTo({ left: index * row.current.clientWidth, behavior });
  };

  useLayoutEffect(() => show(first, "instant"), [first]);
  usePhotoTouch(row, shown, onClose);

  // Where a browser bounces at the ends, it can go past the first or last photo.
  const handleScroll = ({ currentTarget: { scrollLeft, clientWidth } }) => {
    const index = Math.min(Math.max(Math.round(scrollLeft / clientWidth), 0), photos.length - 1);
    if (index !== shown) {
      tick();
    }
    setShown(index);
  };

  const handleKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      show(shown + step);
    }
  };

  return (
    <Box sx={{ display: "contents" }} onKeyDown={handleKeyDown}>
      <Box sx={styles.bar}>
        <DialogTitle noWrap sx={styles.title}>{photos[shown]?.title ?? label}</DialogTitle>
        <IconButton autoFocus color="inherit" aria-label="Close photo" sx={styles.close} onClick={onClose}>
          <Close />
        </IconButton>
      </Box>
      <Box
        ref={row}
        tabIndex={0}
        sx={styles.row}
        onScroll={handleScroll}
      >
        {photos.map(({ src, small, width, height, alt, maxWidth }, i) => (
          <Box key={src} sx={styles.slide} aria-hidden={i !== shown}>
            {Math.abs(i - shown) <= 1 ? (
              <Box
                component="img"
                src={src}
                alt={alt}
                draggable={false}
                style={{
                  aspectRatio: width / height,
                  width: `min(100%, calc((100dvh - var(--bars)) * ${width / height}))`,
                  maxWidth,
                  backgroundImage: `url("${small}")`,
                }}
                sx={styles.photo}
              />
            ) : null}
          </Box>
        ))}
      </Box>
      {photos.length > 1 ? (
        <Box sx={styles.bar}>
          <IconButton color="inherit" aria-label="Previous photo" disabled={shown === 0} onClick={() => show(shown - 1)}>
            <ChevronLeft />
          </IconButton>
          <Typography aria-live="polite" sx={styles.count}>{shown + 1} of {photos.length}</Typography>
          <IconButton
            color="inherit"
            aria-label="Next photo"
            disabled={shown === photos.length - 1}
            onClick={() => show(shown + 1)}
          >
            <ChevronRight />
          </IconButton>
        </Box>
      ) : null}
    </Box>
  );
}

Slides.propTypes = {
  label: PropTypes.string.isRequired,
  photos: PropTypes.arrayOf(photoShape).isRequired,
  start: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
};

// Shows one photo at a time, starting with the one someone picked. It's closed while that is -1.
export default function PhotoViewer({ label, photos, start, onClose }) {
  return (
    <Dialog
      fullScreen
      open={start !== -1}
      onClose={onClose}
      slotProps={{ paper: { sx: styles.paper } }}
    >
      <Slides label={label} photos={photos} start={start} onClose={onClose} />
    </Dialog>
  );
}

PhotoViewer.propTypes = {
  label: PropTypes.string.isRequired,
  photos: PropTypes.arrayOf(photoShape).isRequired,
  start: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
};
