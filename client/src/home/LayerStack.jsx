import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { prefersReducedMotion } from "../shared/util/scroll.js";

const SIZE = 180;
const GAP = 58;
const OPENING = 60;
const TILT = 62;
// The angles where no logo hides behind another.
const SPIN = 210;
const OTHER_SPIN = 330;
const COAST_MS = 450;
const OPENING_SPEED = 0.4;

const styles = {
  stage: {
    height: "420px",
    display: "grid",
    placeItems: "center",
    perspective: "1200px",
    cursor: "grab",
    "&:active": { cursor: "grabbing" },
    userSelect: "none",
    // Swiping up or down still scrolls the page.
    touchAction: "pan-y pinch-zoom",
  },
  stack: {
    position: "relative",
    top: "12px",
    width: SIZE,
    height: SIZE,
    transformStyle: "preserve-3d",
    transform: "rotateX(var(--tilt)) rotateZ(var(--spin))",
  },
  // Fading a whole layer would flatten its logos onto it, so only colors and the logos themselves fade.
  layer: (theme) => {
    const glass = (color, strength) => ({
      backgroundColor: alpha(color, 0.18 * strength),
      borderColor: alpha(color, 0.65 * strength),
    });
    return {
      position: "absolute",
      inset: 0,
      borderRadius: "28px",
      border: "1.5px solid",
      backgroundImage: "linear-gradient(135deg, rgba(255, 255, 255, 0.3), transparent 60%)",
      transformStyle: "preserve-3d",
      transition: "transform 0.7s cubic-bezier(0.3, 1.3, 0.5, 1), background-color 0.3s, border-color 0.3s",
      "@media (prefers-reduced-motion: reduce)": { transition: "none" },
      "&::before, &::after": {
        content: '""',
        position: "absolute",
        inset: "-1.5px",
        borderRadius: "inherit",
        border: "1.5px solid",
        borderColor: "inherit",
      },
      "&::before": { transform: "translateZ(-3px)" },
      "&::after": { transform: "translateZ(-6px)" },
      ...glass(theme.palette.info.main, 1),
      "&.faded": glass(theme.palette.info.main, 0.4),
      "&.picked": glass(theme.palette.secondary.main, 1.4),
    };
  },
  // Undoes the stack's turn, so each logo always faces the visitor.
  logo: {
    position: "absolute",
    transform:
      "translate(-50%, -50%) translateZ(28px) rotateZ(calc(-1 * var(--spin))) rotateX(calc(-1 * var(--tilt)))",
  },
  tile: {
    width: 44,
    height: 44,
    display: "grid",
    placeItems: "center",
    borderRadius: "12px",
    backgroundColor: "#fff",
    boxShadow: "0 3px 10px rgba(0, 0, 0, 0.3)",
    transition: "scale 0.4s, opacity 0.3s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    ".faded &": { opacity: 0.35 },
    ".picked &": { scale: "1.2" },
    // Keeps a long press from opening the phone's image menu.
    "& img": { width: 28, height: 28, objectFit: "contain", pointerEvents: "none" },
  },
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Spreads a layer's logos in a circle, with four of them in the corners, or puts a single one in the middle.
function logoPosition(i, count) {
  const radius = { 1: 0, 4: 35 }[count] ?? 30;
  const angle = (i / count) * 2 * Math.PI + (count === 4 ? Math.PI / 4 : 0);
  return {
    left: `${50 + radius * Math.cos(angle)}%`,
    top: `${50 + radius * Math.sin(angle)}%`,
  };
}

function nearestRest(spin) {
  const [a, b] = [SPIN, OTHER_SPIN].map((rest) => rest + Math.round((spin - rest) / 360) * 360);
  return Math.abs(a - spin) <= Math.abs(b - spin) ? a : b;
}

export default function LayerStack({ layers, picked, onPick }) {
  const stage = useRef(null);
  const [firstSpin] = useState(() => (prefersReducedMotion() ? SPIN : SPIN - OPENING_SPEED * COAST_MS));
  const view = useRef({ spin: firstSpin, tilt: TILT, frame: 0 });
  const drag = useRef(null);
  const [unfolded, setUnfolded] = useState(false);

  const turn = (spin, tilt) => {
    Object.assign(view.current, { spin, tilt: clamp(tilt, 40, 78) });
    stage.current.style.setProperty("--spin", `${view.current.spin}deg`);
    stage.current.style.setProperty("--tilt", `${view.current.tilt}deg`);
  };

  // Keeps turning after a drag, then settles at an angle where every logo shows.
  const settle = (speed) => {
    if (prefersReducedMotion()) {
      return;
    }
    const { spin, tilt } = view.current;
    const spinLeft = nearestRest(spin + speed * COAST_MS) - spin;
    const start = performance.now();
    const step = (now) => {
      const done = 1 - Math.exp(-Math.max(now - start, 0) / COAST_MS);
      turn(spin + spinLeft * done, tilt + (TILT - tilt) * done);
      if (done < 0.999) {
        view.current.frame = requestAnimationFrame(step);
      }
    };
    view.current.frame = requestAnimationFrame(step);
  };

  useEffect(() => {
    const { current } = view;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          setUnfolded(true);
          settle(OPENING_SPEED);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(current.frame);
    };
  }, []);

  const handleDown = (event) => {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }
    cancelAnimationFrame(view.current.frame);
    stage.current.setPointerCapture(event.pointerId);
    // A logo can be seen through the layers above it, so it wins over them.
    const logo = document
      .elementsFromPoint(event.clientX, event.clientY)
      .find((element) => element.matches("[data-logo]"));
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      speed: 0,
      moved: false,
      layer: (logo ?? event.target).closest("[data-layer]")?.dataset.layer,
    };
  };

  const handleMove = (event) => {
    const from = drag.current;
    // A second finger doesn't count.
    if (!from || !event.isPrimary) {
      return;
    }
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    if (!from.moved && Math.hypot(x, y) < 5) {
      return;
    }
    turn(view.current.spin - x * 0.5, view.current.tilt - y * 0.3);
    Object.assign(from, {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      speed: (-x * 0.5) / Math.max(event.timeStamp - from.time, 8),
      moved: true,
    });
  };

  const handleUp = (event) => {
    const from = drag.current;
    if (!from || !event.isPrimary) {
      return;
    }
    drag.current = null;
    const stillMoving = event.timeStamp - from.time < 80;
    settle(stillMoving ? clamp(from.speed, -1.5, 1.5) : 0);
    if (!from.moved && from.layer) {
      onPick(Number(from.layer));
    }
  };

  // The browser takes over when a touch turns out to be a page scroll.
  const handleCancel = () => {
    drag.current = null;
    settle(0);
  };

  const layerHeight = (i) => {
    const height = ((layers.length - 1) / 2 - i) * GAP * (unfolded ? 1 : 0.2);
    // The top layer has nothing above it to move out of the way.
    if (!picked) {
      return height;
    }
    return height + (i < picked ? OPENING / 2 : -OPENING / 2);
  };

  return (
    <Box
      ref={stage}
      aria-hidden
      sx={styles.stage}
      style={{ "--spin": `${firstSpin}deg`, "--tilt": `${TILT}deg` }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleCancel}
    >
      <Box sx={styles.stack}>
        {layers.map((layer, i) => (
          <Box
            key={layer.name}
            data-layer={i}
            className={picked === null ? undefined : picked === i ? "picked" : "faded"}
            sx={styles.layer}
            style={{ transform: `translateZ(${layerHeight(i)}px)` }}
          >
            {layer.tech.map(({ name, logo }, j) => (
              <Box key={name} sx={styles.logo} style={logoPosition(j, layer.tech.length)}>
                <Box data-logo sx={styles.tile}>
                  <img src={logo} alt="" />
                </Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

LayerStack.propTypes = {
  layers: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      tech: PropTypes.arrayOf(
        PropTypes.shape({
          name: PropTypes.string.isRequired,
          logo: PropTypes.string.isRequired,
        }),
      ).isRequired,
    }),
  ).isRequired,
  picked: PropTypes.number,
  onPick: PropTypes.func.isRequired,
};
