import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, ButtonBase } from "@mui/material";
import { prefersReducedMotion } from "./util/scroll.js";
import PhotoControls from "./PhotoControls.jsx";
import PhotoViewer, { photoShape } from "./PhotoViewer.jsx";
import { useOpenPhoto } from "./useOpenPhoto.js";

const PHOTO_MS = 5000;

const styles = {
  root: {
    position: "relative",
  },
  frame: {
    width: "100%",
    aspectRatio: "16 / 9",
    // Keeps the photos below the pause button.
    isolation: "isolate",
    backgroundColor: "divider",
  },
  photo: {
    position: "absolute",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity: 0,
    // The last photo stays until the next one has faded in on top of it.
    transition: "opacity 0s 1s",
    // Here, because the photo would cover the button's own ring.
    ".Mui-focusVisible > &": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: "-3px" },
  },
  shown: {
    zIndex: 1,
    opacity: 1,
    transition: "opacity 1s",
  },
};

// Shows one photo at a time, and a tap opens it with the rest. `held` stops it from moving on.
export default function PhotoSlideshow({ label, photos, held }) {
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [focused, setFocused] = useState(false);
  const { start, open, close } = useOpenPhoto(photos, label);
  const shown = step % photos.length;
  const nextIsLoaded = loaded >= (step + 1) % photos.length;
  const moving = photos.length > 1 && playing && !held && !focused && start === -1 && nextIsLoaded;

  useEffect(() => {
    if (!moving) {
      return undefined;
    }
    const timer = setTimeout(() => setStep(step + 1), PHOTO_MS);
    return () => clearTimeout(timer);
  }, [moving, step]);

  return (
    <Box sx={styles.root}>
      <ButtonBase
        disableRipple
        aria-label={`Open photo: ${photos[shown].alt}`}
        onClick={() => open(photos[shown])}
        onFocusVisible={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={styles.frame}
      >
        {photos.slice(0, step + 2).map((photo, i) => (
          <Box
            key={photo.src}
            component="img"
            loading="lazy"
            src={photo.src}
            alt=""
            onLoad={() => setLoaded((most) => Math.max(most, i))}
            sx={[styles.photo, i === shown && styles.shown]}
          />
        ))}
      </ButtonBase>
      {photos.length > 1 ? <PhotoControls playing={playing} onToggle={() => setPlaying(!playing)} /> : null}
      <PhotoViewer label={label} photos={photos} start={start} onClose={close} />
    </Box>
  );
}

PhotoSlideshow.propTypes = {
  label: PropTypes.string.isRequired,
  photos: PropTypes.arrayOf(photoShape).isRequired,
  held: PropTypes.bool.isRequired,
};
