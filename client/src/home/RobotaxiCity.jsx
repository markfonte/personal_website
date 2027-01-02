import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, ButtonBase, CircularProgress, createSvgIcon, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import confetti from "canvas-confetti";
import FitnessCenter from "@mui/icons-material/FitnessCenter";
import MenuBook from "@mui/icons-material/MenuBook";
import School from "@mui/icons-material/School";
import SportsBasketball from "@mui/icons-material/SportsBasketball";
import TapVibration from "../shared/TapVibration.jsx";
import { isOnScreen, prefersReducedMotion } from "../shared/util/scroll.js";
import { tickAtNotches, vibrate } from "../shared/util/vibrate.js";
import { honk } from "./horn.js";
import { callCar, hurryDucks, isRated, newGame, pickUps, play, RATING_SECONDS, starsFor } from "./robotaxiGame.js";
import { turnable, useTurning } from "./useTurning.js";

const icons = { gym: FitnessCenter, court: SportsBasketball, library: MenuBook, campus: School };
const DuckIcon = createSvgIcon(
  <path d="M14.5 2.5a4.7 4.7 0 0 0-4.3 6.6c.3.7.1 1.4-.7 1.4H7.2c-1.9 0-3.3-.6-4.3-1.9-.4-.5-1.2-.2-1.2.4v4c0 4.7 3.2 8 7.8 8h4c4.3 0 7.3-2.2 7.3-5.6 0-2.1-1.2-3.8-3.1-4.8.6-.5 1-1.1 1.2-1.7l3.4-1.1c.6-.2.6-1 0-1.2l-3.2-1.1a4.7 4.7 0 0 0-4.6-3zm1 2.7a1 1 0 1 1 0 2.1 1 1 0 0 1 0-2.1z" />,
  "Duck",
);
// By how many stars someone still gives.
const ringColors = { 5: "#1f8f4e", 4: "#e0630c", 3: "#cf2a27" };
const verdicts = {
  5: "Five stars!",
  4: "Four stars. They waited a while.",
  3: "Three stars. They waited too long.",
  1: "One star. They gave up waiting.",
};
// Every ride brings another one.
const tips = ["Tap the car to honk.", "The ring shows how long they'll wait.", "Drag to spin the city."];
const FIRST_SPIN = 0.72;
const SPIN_PER_PIXEL = 0.008;
// Half a turn after letting go, at most.
const MAX_COASTING = 12;
const NOTCH = Math.PI / 12;
// Milliseconds on, off and on again.
const HONK = [100, 80, 140];
const STAR = [40, 90];
const GAVE_UP = [500];
// Just in front of the game in full screen.
const STARS_LAYER = 1301;

const bob = keyframes`
  to { translate: 0 -4px; }
`;
const fadeOut = keyframes`
  0%, 70% { opacity: 1; }
  to { opacity: 0; }
`;

// Grows with the city.
const bubbleSize = { "--size": "clamp(34px, 8cqmin, 60px)" };

const styles = {
  stage: {
    position: "relative",
    containerType: "size",
    flex: 1,
    // The city doesn't get any bigger in a taller one.
    maxHeight: "100cqw",
    display: "grid",
    placeItems: "center",
  },
  city: {
    position: "absolute",
    inset: 0,
  },
  // Goes from the top of the bubble to the rider's feet, so tapping either one works.
  rider: {
    position: "absolute",
    top: 0,
    left: 0,
    ...bubbleSize,
    width: "48px",
    height: "calc(var(--size) + 34px)",
    marginLeft: "-24px",
    marginTop: "calc(-8px - var(--size))",
    alignItems: "flex-start",
    // Their stars are in front of everything.
    "&.arrived, &.left": { zIndex: 1 },
    "&[aria-disabled=true]": { pointerEvents: "none" },
  },
  bubble: (theme) => ({
    position: "relative",
    flexShrink: 0,
    minWidth: "var(--size)",
    height: "var(--size)",
    display: "grid",
    placeItems: "center",
    borderRadius: "calc(var(--size) / 2)",
    color: "#00274C",
    backgroundColor: "#fff",
    boxShadow: 3,
    transition: "scale 0.3s, background-color 0.3s",
    "@media (prefers-reduced-motion: reduce)": { transitionDuration: "0s" },
    "@media (hover: hover)": { ".waiting:hover &": { scale: "1.12" } },
    ".Mui-focusVisible &": { outline: `3px solid ${theme.palette.secondary.main}`, outlineOffset: "2px" },
    "& svg": { width: "calc(var(--size) * 0.58)", height: "auto" },
    "&::after": {
      content: '""',
      position: "absolute",
      bottom: "-3px",
      width: "10px",
      height: "10px",
      backgroundColor: "inherit",
      transform: "rotate(45deg)",
    },
    ".called &, .boarding &, .riding &, .arrived &": { backgroundColor: "#FFCB05" },
    ".left &": { color: "#fff", backgroundColor: ringColors[3] },
    // Shows the stars first.
    ".arrived &, .left &": { padding: "0 12px", scale: "0", transitionDelay: `${RATING_SECONDS - 0.3}s, 0s` },
  }),
  number: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    color: "#fff",
    backgroundColor: "#00274C",
    fontWeight: "bold",
    lineHeight: "18px",
  },
  // Runs down along the edge of the bubble.
  patience: {
    display: "none",
    ".waiting &, .called &": { display: "block" },
    position: "absolute",
    inset: "2px",
    borderRadius: "50%",
    background: "conic-gradient(var(--ring) calc(var(--patience) * 1turn), rgba(0, 39, 76, 0.14) 0)",
    mask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 0)",
  },
  noDucks: {
    visibility: "hidden",
  },
  // Asks for a tap.
  bob: {
    animation: `${bob} 0.7s ease-in-out infinite alternate`,
    "@media (prefers-reduced-motion: reduce)": { animation: "none" },
  },
  car: {
    position: "absolute",
    top: 0,
    left: 0,
    ...bubbleSize,
    width: "calc(1.3 * var(--size))",
    aspectRatio: "1",
    margin: "calc(-0.65 * var(--size)) 0 0 calc(-0.65 * var(--size))",
    cursor: "pointer",
  },
  // In front of the riders' bubbles, but only for a moment so those stay easy to tap.
  beeping: {
    zIndex: 1,
  },
  beep: {
    position: "absolute",
    bottom: "100%",
    left: "50%",
    padding: "2px 8px",
    borderRadius: "10px",
    color: "#00274C",
    backgroundColor: "#fff",
    boxShadow: 2,
    transform: "translateX(-50%)",
    whiteSpace: "nowrap",
    animation: `${fadeOut} 1.1s forwards`,
  },
};

function spinBy(view, angle) {
  tickAtNotches(view.spin, view.spin + angle, NOTCH);
  view.spin += angle;
}

function throwStars({ left, top, width }, zIndex) {
  confetti({
    zIndex,
    origin: { x: (left + width / 2) / window.innerWidth, y: top / window.innerHeight },
    particleCount: 5,
    shapes: ["star"],
    colors: ["#FFCB05"],
    spread: 80,
    startVelocity: 15,
    gravity: 0.7,
    scalar: 1.2,
    ticks: 90,
    disableForReducedMotion: true,
  });
}

function describe(riders, ducks, rides, streak) {
  const find = (...states) => riders.find(({ state }) => states.includes(state));
  const [rated] = riders.filter(isRated).sort((a, b) => a.seconds - b.seconds);
  if (rated) {
    return rated.stars === 5 && streak > 1 ? `Five stars! ${streak} in a row.` : verdicts[rated.stars];
  }
  if (ducks) {
    return ducks.hurried ? "Quack quack!" : "Ducks! Tap to hurry them along.";
  }
  const onBoard = find("boarding", "riding");
  if (onBoard) {
    return `Next stop: ${onBoard.place.name}.${find("called") ? "" : " Who's next?"}`;
  }
  if (find("called")) {
    return "The car is on its way.";
  }
  return rides ? tips[rides % tips.length] : "Pick a rider to send the car.";
}

export default function RobotaxiCity({ isDarkTheme, fullScreen, rides, streak, onRated }) {
  const stage = useRef(null);
  const cityBox = useRef(null);
  const markers = useRef([]);
  const carMarker = useRef(null);
  const duckMarker = useRef(null);
  const game = useRef(null);
  const view = useRef({ spin: FIRST_SPIN, speed: 0 });
  const [riders, setRiders] = useState([]);
  const [ducks, setDucks] = useState(null);
  const [beeps, setBeeps] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Object.assign(view.current, { isDark: isDarkTheme, fullScreen });
  }, [isDarkTheme, fullScreen]);

  useEffect(() => {
    const calm = prefersReducedMotion();
    let city;
    let loading;
    let frame;
    let last;
    let inView = false;
    let gone = false;

    const moveMarker = (marker, { x, y }) => {
      // The first frame can come before the buttons are on the page.
      if (marker) {
        marker.style.transform = `translate(${x}px, ${y}px)`;
      }
    };

    const draw = (now) => {
      const seconds = Math.min((now - last) / 1000, 0.1);
      last = now;
      const { current } = view;
      spinBy(current, current.speed * seconds);
      current.speed *= Math.exp(-4 * seconds);
      current.seen ||= stage.current.getBoundingClientRect().top < window.innerHeight * 0.7;
      play(game.current, seconds);
      city.draw(game.current, current, seconds);
      moveMarker(carMarker.current, city.carSpot());
      moveMarker(duckMarker.current, city.duckSpot());
      markers.current.forEach((marker, i) => {
        const rider = game.current.riders[i];
        moveMarker(marker, city.riderSpot(i));
        marker?.style.setProperty("--patience", rider.patience);
        marker?.style.setProperty("--ring", ringColors[starsFor(rider)]);
      });
      frame = requestAnimationFrame(draw);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (city && inView) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const load = async () => {
      try {
        const { buildCity } = await import("./robotaxiScene.js");
        if (gone) {
          return;
        }
        city = buildCity(cityBox.current, calm);
      } catch {
        setFailed(true);
        return;
      }
      const copyGame = () => {
        const called = pickUps(game.current);
        setRiders(game.current.riders.map((rider) => ({ ...rider, number: called.indexOf(rider) + 1 })));
        setDucks(game.current.ducks && { ...game.current.ducks });
      };
      game.current = newGame({
        cruising: !calm,
        onChange: (rider) => {
          copyGame();
          if (rider && isRated(rider)) {
            onRated(rider.stars);
            const marker = markers.current[game.current.riders.indexOf(rider)];
            if (isOnScreen(marker)) {
              vibrate(rider.state === "left" ? GAVE_UP : Array(rider.stars).fill(STAR).flat());
            }
            if (rider.stars === 5) {
              throwStars(marker.getBoundingClientRect(), view.current.fullScreen ? STARS_LAYER : undefined);
            }
          }
        },
      });
      copyGame();
      run();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.at(-1).isIntersecting;
        if (inView) {
          loading ??= load();
        }
        run();
      },
      { rootMargin: "300px" },
    );
    observer.observe(stage.current);

    return () => {
      gone = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      city?.remove();
    };
  }, []);

  const handlers = useTurning(stage, {
    onGrab: () => {
      view.current.speed = 0;
    },
    onTurn: (x) => {
      spinBy(view.current, -x * SPIN_PER_PIXEL);
    },
    onLetGo: (speed) => {
      const perSecond = -speed * SPIN_PER_PIXEL * 1000;
      view.current.speed = prefersReducedMotion() ? 0 : Math.max(-MAX_COASTING, Math.min(MAX_COASTING, perSecond));
    },
  });

  const nobodyCalled = riders.every(({ state }) => state === "waiting");

  return (
    <>
      <Box ref={stage} sx={[turnable, styles.stage]} {...handlers}>
        <Box ref={cityBox} aria-hidden sx={styles.city} />
        {failed ? <Typography>The game couldn&apos;t load.</Typography> : null}
        {failed || riders.length ? null : <CircularProgress color="secondary" />}
        {riders.length ? (
          <ButtonBase
            ref={carMarker}
            aria-hidden
            tabIndex={-1}
            disableRipple
            sx={[styles.car, beeps > 0 && styles.beeping]}
            onClick={() => {
              setBeeps(beeps + 1);
              honk(HONK);
              hurryDucks(game.current);
            }}
          >
            {beeps ? (
              <Typography key={beeps} variant="caption" sx={styles.beep} onAnimationEnd={() => setBeeps(0)}>
                beep beep!
              </Typography>
            ) : null}
            <TapVibration pattern={HONK} />
          </ButtonBase>
        ) : null}
        {riders.map((rider, i) => {
          const { state, place, number, stars } = rider;
          const Icon = icons[place.id];
          return (
            <ButtonBase
              key={i}
              ref={(node) => {
                markers.current[i] = node;
              }}
              aria-label={`Pick up the rider going to ${place.name}`}
              aria-disabled={state !== "waiting"}
              disableRipple
              className={state}
              sx={styles.rider}
              onClick={() => callCar(game.current, game.current.riders[i])}
            >
              <Box sx={[styles.bubble, !rides && nobodyCalled && styles.bob]}>
                <Box sx={styles.patience} />
                {isRated(rider) ? (
                  <Typography component="span">{"★".repeat(stars).padEnd(5, "☆")}</Typography>
                ) : (
                  <Icon />
                )}
                {number ? (
                  <Typography variant="caption" sx={styles.number}>
                    {number}
                  </Typography>
                ) : null}
              </Box>
              <TapVibration />
            </ButtonBase>
          );
        })}
        {riders.length ? (
          <ButtonBase
            ref={duckMarker}
            aria-label="Hurry the ducks along"
            disableRipple
            className={ducks?.hurried ? "called" : undefined}
            sx={[styles.rider, !ducks && styles.noDucks]}
            onClick={() => hurryDucks(game.current)}
          >
            <Box sx={[styles.bubble, ducks && !ducks.hurried && styles.bob]}>
              <DuckIcon />
            </Box>
            <TapVibration />
          </ButtonBase>
        ) : null}
      </Box>
      <Typography align="center" aria-live="polite" sx={{ minHeight: "1lh" }}>
        {riders.length ? describe(riders, ducks, rides, streak) : null}
      </Typography>
    </>
  );
}

RobotaxiCity.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
  fullScreen: PropTypes.bool.isRequired,
  rides: PropTypes.number.isRequired,
  streak: PropTypes.number.isRequired,
  onRated: PropTypes.func.isRequired,
};
