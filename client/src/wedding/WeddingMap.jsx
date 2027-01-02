import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router";
import { Map as CityMap, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import {
  Box,
  Button,
  ButtonBase,
  GlobalStyles,
  IconButton,
  Tooltip,
  Typography,
  Unstable_TrapFocus as FocusTrap,
  useTheme,
} from "@mui/material";
import { Close, Favorite, FlightOutlined, Fullscreen, Replay } from "@mui/icons-material";
import { SETTLE_MS } from "../shared/SwipeCards.jsx";
import TapVibration from "../shared/TapVibration.jsx";
import { tick } from "../shared/util/vibrate.js";
import { weddingPhotoUrl } from "./api.js";
import { airportRoute, framed, nearby, surroundings } from "./cityMap.js";
import {
  GAP,
  HEAD,
  SHORTEST_STEM,
  arrange,
  boxAround,
  centeredOn,
  listSpots,
  nameSpots,
  pinSpots,
  routeSpots,
} from "./mapSigns.js";
import { stayIcons } from "./MapBox.jsx";
import { mapStyle, selectArea, showRoute } from "./mapStyle.js";
import { PageLink } from "./PageButton.jsx";
import { Credit } from "./PhotoCard.jsx";
import { formatDate } from "./schedule.js";
import { bordered, focusRing } from "./styles.js";
import { EventStop } from "./WeddingSchedule.jsx";

setWorkerUrl(workerUrl);

// The camera for the whole city and for one area or place, with some room around them for signs.
const WIDE = {
  city: { pitch: 54, bearing: -5, margin: { top: 70, bottom: 24, side: 40 } },
  area: { pitch: 55, bearing: 14, margin: { top: 80, bottom: 50, side: 60 } },
};
// Turned to make the most of a phone's shape.
const NARROW = {
  city: { pitch: 40, bearing: 20, margin: { top: 60, bottom: 34, side: 10 } },
  area: { pitch: 50, bearing: 10, margin: { top: 80, bottom: 50, side: 16 } },
};
const isNarrow = (element) => element.clientWidth < 600;
const FLIGHT_MS = 1800;
const PHOTO_HEAD = 48;
const SMALL_HEAD = 26;
const TINY_HEAD = 18;
const TINY_HEART = 12;
// How close to the middle of a heart a tap has to be.
const HEART_REACH = 24;
// The corners taken by the full screen button, which has zoom buttons below it on a wide map, the reset button
// and the map's credit.
const FULL_SCREEN = { width: 52, height: 52 };
const ZOOM = { width: 52, height: 124 };
const RESET = { width: 100, height: 48 };
const CREDIT = { width: 160, height: 28 };
const ROUTE = "route";
// What covers what, where they meet. A pin on a longer stem goes behind the shorter ones.
const LAYERS = { favorite: 1, area: 2, event: 200, shown: 201 };

const mapCredit = { label: "Map: © OpenStreetMap", url: "https://www.openstreetmap.org/copyright" };

const halo = ({ palette }) => ({
  textShadow: Array(4).fill(`0 0 4px ${palette.background.paper}`).join(),
});

const focusOutline = {
  "&.Mui-focusVisible": { ...focusRing, borderRadius: "6px" },
};

const styles = {
  frame: {
    position: "absolute",
    inset: 0,
    outline: "none",
  },
  fullScreen: {
    position: "fixed",
    zIndex: "modal",
    backgroundColor: "background.paper",
    // Fingers don't scroll or zoom the page behind it.
    touchAction: "none",
  },
  map: {
    height: "100%",
    // Keeps the signs' layers below everything outside the map.
    isolation: "isolate",
    "&.maplibregl-map": { font: "inherit" },
    // A tap on the empty space in a sign goes to what's behind it.
    "& .maplibregl-marker": { pointerEvents: "none", "& button": { pointerEvents: "auto" } },
    "& .maplibregl-canvas": {
      outline: "none",
      "&.Mui-focusVisible:focus": { ...focusRing, outlineOffset: "-4px" },
    },
    // A small note instead of a gray cover, because a finger that only scrolls past the map shows it too.
    "& .maplibregl-cooperative-gesture-screen": {
      inset: "auto 0 36px",
      width: "fit-content",
      marginX: "auto",
      padding: "6px 14px",
      borderRadius: "999px",
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      fontSize: "0.85rem",
    },
    "& .maplibregl-ctrl-top-right": { top: "44px" },
    "& .maplibregl-ctrl-group": { backgroundColor: "background.paper" },
    "& .maplibregl-ctrl-group button:focus-visible": ({ palette }) => (
      { boxShadow: `0 0 0 2px ${palette.text.primary}` }
    ),
    "& .maplibregl-ctrl-icon": ({ palette }) => ({ filter: palette.mode === "dark" ? "invert(1)" : "none" }),
  },
  pin: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    color: "secondary.main",
  },
  pinButton: {
    position: "relative",
    font: "inherit",
    ...focusOutline,
  },
  head: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: HEAD,
    height: HEAD,
    border: 2,
    borderColor: "background.paper",
    borderRadius: "50%",
    backgroundColor: "currentColor",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3)",
    fontSize: "20px",
    "& > svg": { color: "background.paper" },
  },
  airport: {
    color: "text.secondary",
  },
  photoHead: {
    width: PHOTO_HEAD,
    height: PHOTO_HEAD,
    objectFit: "cover",
  },
  smallHead: {
    width: SMALL_HEAD,
    height: SMALL_HEAD,
    fontSize: "15px",
  },
  // Easy to tap at any size.
  heart: {
    minWidth: SMALL_HEAD,
    minHeight: SMALL_HEAD,
    ...focusOutline,
  },
  tinyHead: {
    width: TINY_HEAD,
    height: TINY_HEAD,
    border: 0,
    fontSize: TINY_HEART,
  },
  favorite: {
    backgroundColor: "background.paper",
    "& > svg": { color: "secondary.main" },
  },
  stem: {
    width: "2px",
    backgroundColor: "currentColor",
    transition: "height 0.3s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  // Where the pin stands, drawn flat on the ground.
  foot: {
    width: "11px",
    height: "7px",
    marginY: "-3px",
    border: 1,
    borderColor: "background.paper",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  },
  sign: {
    color: "text.primary",
    fontSize: "0.85rem",
    fontWeight: 500,
    lineHeight: 1.1,
  },
  pinSign: {
    position: "absolute",
    top: "50%",
    width: "max-content",
    maxWidth: "80px",
    transform: "translateY(-50%)",
  },
  shownSign: {
    maxWidth: "134px",
    padding: "4px 9px",
    borderRadius: "10px",
    backgroundColor: "background.paper",
    boxShadow: "0 1px 4px rgba(0, 0, 0, 0.25)",
  },
  left: { right: `calc(100% + ${GAP}px)`, textAlign: "right" },
  right: { left: `calc(100% + ${GAP}px)`, textAlign: "left" },
  house: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "5px",
  },
  areaName: {
    gap: "4px",
    padding: { xs: "3px 9px", sm: "3px 10px 3px 7px" },
    border: 1,
    borderColor: "secondary.main",
    borderRadius: "999px",
    color: "secondary.main",
    backgroundColor: "background.paper",
    font: "inherit",
    fontSize: "0.85rem",
    fontWeight: 500,
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    "& > svg": { display: { xs: "none", sm: "block" }, fontSize: "17px" },
    "&.Mui-focusVisible": focusRing,
  },
  chosen: {
    color: "secondary.contrastText",
    backgroundColor: "secondary.main",
  },
  houseEvent: {
    gap: "5px",
    font: "inherit",
    color: "secondary.main",
    ...focusOutline,
  },
  note: {
    maxWidth: "150px",
    color: "text.primary",
    fontSize: "0.85rem",
    fontStyle: "italic",
    lineHeight: 1.15,
    textAlign: "left",
    textWrap: "balance",
  },
  time: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    // Two short lines on a phone.
    width: { xs: "min-content", sm: "max-content" },
    padding: { xs: "3px 9px", sm: "2px 9px 2px 6px" },
    borderRadius: "14px",
    color: "background.paper",
    backgroundColor: "text.secondary",
    fontSize: "0.85rem",
    fontWeight: 500,
    lineHeight: { xs: 1.1, sm: 1.2 },
    textAlign: "center",
    "& > svg": { display: { xs: "none", sm: "block" }, fontSize: "15px" },
    "& span": { whiteSpace: "nowrap" },
  },
  reset: {
    position: "absolute",
    top: "8px",
    left: "8px",
    "&, &:hover": { backgroundColor: "background.paper" },
  },
  fullScreenButton: {
    position: "absolute",
    top: "6px",
    right: "6px",
    "&, &:hover": { backgroundColor: "background.paper" },
  },
  peek: {
    position: "absolute",
    right: "8px",
    bottom: "30px",
    left: "8px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    maxWidth: "420px",
    marginX: "auto",
    padding: "10px 6px 10px 12px",
    ...bordered,
    backgroundColor: "background.paper",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
    textAlign: "left",
    outline: "none",
    // Lets a tap anywhere on the panel open its link, except on the close button, which comes after it.
    "& a::after": { content: '""', position: "absolute", inset: 0 },
  },
  peekPhoto: {
    width: "76px",
    height: "76px",
    borderRadius: "8px",
    objectFit: "cover",
  },
  peekText: {
    flex: 1,
    minWidth: 0,
  },
  peekTitle: {
    lineHeight: 1.25,
  },
};

// As MUI's buttons do. The browser's own way would also outline a map that was clicked once someone presses Shift.
const markFocus = ({ target }) => target.classList.toggle("Mui-focusVisible", target.matches(":focus-visible"));

// Shows the whole city, unless there are places to move closer to.
function cameraFor(element, city, places) {
  const views = isNarrow(element) ? NARROW : WIDE;
  const [points, view] = places
    ? [places, views.area]
    : [Object.values(city.areas).flatMap(({ outline }) => outline), views.city];
  return framed(points, view, element.clientWidth, element.clientHeight);
}

// Otherwise a mouse wheel over the buttons or the preview scrolls the page behind a full-screen map.
const pageStaysStill = { body: { overflow: "hidden" } };

// Fills its space on the page or, in full screen, the whole screen.
function Frame({ fullScreen, onToggle, children }) {
  const label = fullScreen ? "Close full screen" : "Full screen";
  return (
    <FocusTrap open={fullScreen} disableRestoreFocus>
      <Box
        {...(fullScreen && { role: "dialog", "aria-modal": true, "aria-label": "Map" })}
        tabIndex={-1}
        onKeyDown={({ key }) => fullScreen && key === "Escape" && onToggle()}
        sx={[styles.frame, fullScreen && styles.fullScreen]}
      >
        {fullScreen ? <GlobalStyles styles={pageStaysStill} /> : null}
        {children}
        <Tooltip title={label} placement="left" disableTouchListener>
          <IconButton color="secondary" aria-label={label} onClick={onToggle} sx={styles.fullScreenButton}>
            {fullScreen ? <Close /> : <Fullscreen />}
          </IconButton>
        </Tooltip>
      </Box>
    </FocusTrap>
  );
}

Frame.propTypes = {
  fullScreen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

function Stem({ height }) {
  return (
    <>
      <Box sx={styles.stem} style={{ height }} />
      <Box sx={styles.foot} />
    </>
  );
}

Stem.propTypes = {
  height: PropTypes.number.isRequired,
};

const eventColor = (event) => (event.private ? { color: "gold.main" } : null);

// Pins content to a place on the map, which moves it along as the map moves.
function OnMap({ map, place: [lng, lat], anchor = "center", offset: [across, down] = [0, 0], layer, hidden = false, children }) {
  const [element] = useState(() => document.createElement("div"));
  useEffect(() => {
    element.style.zIndex = layer;
    const marker = new Marker({ element, anchor, offset: [across, down] }).setLngLat([lng, lat]).addTo(map);
    return () => marker.remove();
  }, [map, element, anchor, across, down, layer, lng, lat]);
  useEffect(() => {
    element.style.visibility = hidden ? "hidden" : "";
  }, [element, hidden]);
  return createPortal(children, element);
}

OnMap.propTypes = {
  map: PropTypes.object.isRequired,
  place: PropTypes.arrayOf(PropTypes.number).isRequired,
  anchor: PropTypes.string,
  offset: PropTypes.arrayOf(PropTypes.number),
  layer: PropTypes.number.isRequired,
  hidden: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

function Peek({ entry, page, onClose }) {
  const { title, subtitle, date, time, venue, photo, id } = entry;
  const panel = useRef(null);
  // Takes a keyboard or screen reader along, past all the other pins.
  useEffect(() => panel.current.focus({ preventScroll: true }), [entry]);
  return (
    <Box
      ref={panel}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      sx={styles.peek}
    >
      {photo ? <Box component="img" src={weddingPhotoUrl(photo)} alt="" sx={styles.peekPhoto} /> : null}
      <Box sx={styles.peekText}>
        <Typography variant="h6" component="p" sx={styles.peekTitle}>{title}</Typography>
        {date ? (
          <>
            <Typography variant="body2">{formatDate(date, "short")}, {time}</Typography>
            <Typography variant="body2" color="textSecondary">{venue}</Typography>
          </>
        ) : null}
        {subtitle ? <Typography variant="body2" color="textSecondary">{subtitle}</Typography> : null}
        <Typography variant="body2">
          <PageLink to={`/ellie/${page}${id ? `?open=${id}` : ""}`}>Details</PageLink>
        </Typography>
      </Box>
      <IconButton aria-label="Close" onClick={onClose}><Close /></IconButton>
    </Box>
  );
}

Peek.propTypes = {
  entry: PropTypes.object.isRequired,
  page: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default function WeddingMap({ city, stays, events, favorites, cards, selected, timesRepicked, onSelect, onFail }) {
  const { palette: { mode } } = useTheme();
  const box = useRef(null);
  const [map, setMap] = useState(null);
  const [peek, setPeek] = useState(null);
  const [moved, setMoved] = useState(false);
  const navigate = useNavigate();
  // Kept in the browser's history, so that going back closes the full screen instead of leaving the page.
  const fullScreen = Boolean(useLocation().state?.fullScreenMap);
  const toggleFullScreen = () => (fullScreen ? navigate(-1) : navigate(".", { state: { fullScreenMap: true } }));
  // For a button that goes away, so that a keyboard goes on from the map.
  const focusMap = () => map.getCanvas().focus({ preventScroll: true });
  // Goes to its card, or previews it if that's on another page.
  const open = (entry, page) => ({ currentTarget }) => {
    const index = cards.indexOf(entry);
    if (index >= 0) {
      onSelect(index);
      if (entry.place && currentTarget.matches(":focus-visible")) {
        focusMap();
      }
    } else {
      setPeek({ entry, page, selected, pin: currentTarget });
    }
  };
  const closePeek = () => {
    peek.pin.focus({ preventScroll: true });
    setPeek(null);
  };
  // Waits for the cards to stop, so that it skips the ones they slide past.
  const [settled, setSettled] = useState(selected);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(selected), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [selected]);
  const shown = cards[settled];
  // On Things To Do, the events are only there for orientation, so they make room for the places.
  const placesFirst = cards.some((card) => card.place);
  const area = city.areas[shown.area];
  const isClose = Boolean(area || shown.place);
  const areaStays = useMemo(() => stays.filter((entry) => city.areas[entry.area]), [city, stays]);
  const [layout, setLayout] = useState({});
  // The parts of each sign to measure, by title.
  const signs = useRef({});
  const measure = (title) => (node) => {
    signs.current[title] = node;
  };
  const pins = useMemo(() => [...events, shown].filter(({ place }) => place), [events, shown]);
  const hearts = useMemo(() => favorites.filter((entry) => entry !== shown), [favorites, shown]);
  // Their hearts are bigger than the rest.
  const mainHearts = useMemo(() => (shown.place ? hearts : nearby(city, shown.area, hearts)), [city, shown, hearts]);
  const route = useMemo(() => (shown.airportMinutes && area ? airportRoute(city, area) : null), [city, shown, area]);

  useEffect(() => {
    let created;
    try {
      created = new CityMap({
        container: box.current,
        style: mapStyle(city.data, mode),
        ...cameraFor(box.current, city),
        minZoom: 9,
        maxZoom: 15.5,
        maxPitch: 65,
        cooperativeGestures: true,
        attributionControl: false,
      });
    } catch {
      // The phone or browser can't draw it.
      onFail();
      return undefined;
    }
    if (!isNarrow(box.current)) {
      created.addControl(new NavigationControl({ showCompass: false }));
    }
    // An error this early means that one of its files didn't download.
    created.on("error", onFail);
    created.once("load", () => {
      created.off("error", onFail);
      setMap(created);
    });
    return () => {
      setMap(null);
      created.remove();
    };
  }, [city, mode, onFail]);

  const flyToShown = useCallback(() => {
    const closest = nearby(city, shown.area, [...favorites, ...events]).flatMap(({ place }) => (place ? [place] : []));
    const places = area ? [...area.outline, ...closest] : shown.place && surroundings(shown.place);
    map.flyTo({ ...cameraFor(box.current, city, places), duration: FLIGHT_MS });
    setMoved(false);
  }, [map, city, shown, area, events, favorites]);

  useEffect(() => {
    if (map) {
      selectArea(map, shown.area);
      showRoute(map, route?.path);
      flyToShown();
    }
  }, [map, shown, route, flyToShown, timesRepicked]);

  const reset = () => {
    flyToShown();
    focusMap();
  };

  useEffect(() => {
    // Only a guest's own drag or zoom comes with an event.
    const listener = map?.on("movestart", ({ originalEvent }) => originalEvent && setMoved(true));
    return () => listener?.unsubscribe();
  }, [map]);

  // Clicks once when a pinch can't zoom any further.
  useEffect(() => {
    let atLimit = false;
    const listener = map?.on("zoom", ({ originalEvent }) => {
      const wasAtLimit = atLimit;
      atLimit = map.getZoom() <= map.getMinZoom() || map.getZoom() >= map.getMaxZoom();
      if (originalEvent && atLimit && !wasAtLimit) {
        tick();
      }
    });
    return () => listener?.unsubscribe();
  }, [map]);

  // Fits the same places into the map's new size.
  useEffect(() => {
    const listener = moved ? null : map?.on("resize", flyToShown);
    return () => listener?.unsubscribe();
  }, [map, moved, flyToShown]);

  // With the whole screen to itself, the map moves with one finger.
  useEffect(() => {
    map?.cooperativeGestures[fullScreen ? "disable" : "enable"]();
  }, [map, fullScreen]);

  // Moves the signs out of each other's way whenever the map stops.
  useEffect(() => {
    if (!map) {
      return undefined;
    }
    const tidy = () => {
      const { clientWidth: width, clientHeight: height } = box.current;
      const sizeOf = (title) => {
        const { offsetWidth, offsetHeight } = signs.current[title];
        return { width: offsetWidth, height: offsetHeight };
      };
      const frame = { x: 0, y: 0, width, height };
      const at = (place) => map.project(place);
      const isSeen = ({ x, y }) => x > 0 && x < width && y > HEAD + SHORTEST_STEM && y < height;
      const areas = areaStays.map((entry) => {
        const { outline, center } = city.areas[entry.area];
        return { entry, center: at(center), outline: outline.map(at) };
      });
      const airport = at(city.airport);

      setLayout(arrange({
        frame,
        fixed: [
          { x: width - CREDIT.width, y: height - CREDIT.height, ...CREDIT },
          { x: airport.x - HEAD / 2, y: airport.y - HEAD, width: HEAD, height: HEAD },
          ...hearts.map((entry) => {
            // Signs can cover the edge of a tiny head, but not its heart.
            const size = mainHearts.includes(entry) ? SMALL_HEAD : TINY_HEART;
            return centeredOn(at(entry.place), { width: size, height: size });
          }),
          { x: width - ZOOM.width, y: 0, ...(isNarrow(box.current) ? FULL_SCREEN : ZOOM) },
          ...(moved ? [{ x: 0, y: 0, ...RESET }] : []),
        ],
        signs: [
          ...pins.filter((entry) => isSeen(at(entry.place))).map((entry) => ({
            id: entry.title,
            spots: pinSpots(at(entry.place), sizeOf(entry.title), entry === shown ? PHOTO_HEAD : HEAD),
            rank: placesFirst && entry !== shown ? 1 : 0,
          })),
          ...areas.map(({ entry, center, outline }) => ({
            id: entry.title,
            spots: nameSpots(center, outline, sizeOf(entry.title), frame),
            // A name on another area, or right next to it, would look like that area's name.
            avoid: areas.filter((other) => other.entry !== entry).map((other) => boxAround(other.outline, 8)),
            // Up close, the names of the other areas matter least.
            rank: isClose && entry !== shown ? 2 : 0,
          })),
          ...areas.filter(({ entry }) => signs.current[entry.area])
            .map(({ entry, center, outline }) => ({
              id: entry.area,
              spots: listSpots(center, outline, sizeOf(entry.area)),
              rank: placesFirst ? 1 : 0,
            })),
          ...(route ? [{ id: ROUTE, spots: routeSpots(route.path.map(at), route.arrival, sizeOf(ROUTE)), rank: 1 }] : []),
        ],
      }));
    };
    tidy();
    const { unsubscribe } = map.on("moveend", tidy);
    return unsubscribe;
  }, [map, city, areaStays, shown, isClose, pins, hearts, mainHearts, route, moved]);

  useEffect(() => {
    const listener = map?.on("click", ({ point, originalEvent }) => {
      // A click on a sign gets here too.
      if (originalEvent.target !== map.getCanvas()) {
        return;
      }
      // Hearts are small for a finger, so a tap just next to one counts as well.
      const [nearest] = hearts.map(({ title, place }) => ({ title, distance: map.project(place).dist(point) }))
        .filter(({ distance }) => distance < HEART_REACH)
        .sort((a, b) => a.distance - b.distance);
      if (nearest) {
        tick();
        signs.current[nearest.title].click();
        return;
      }
      setPeek(null);
      const [feature] = map.queryRenderedFeatures(point, { layers: ["area"] });
      const index = cards.findIndex((entry) => feature && entry.area === feature.properties.id);
      if (index >= 0) {
        tick();
        onSelect(index);
      }
    });
    return () => listener?.unsubscribe();
  }, [map, hearts, cards, onSelect]);

  useEffect(() => {
    if (!map || !areaStays.some((entry) => cards.includes(entry))) {
      return undefined;
    }
    const cursor = (style) => () => {
      map.getCanvas().style.cursor = style;
    };
    const listeners = [
      map.on("mouseenter", "area", cursor("pointer")),
      map.on("mouseleave", "area", cursor("")),
    ];
    return () => listeners.forEach((listener) => listener.unsubscribe());
  }, [map, areaStays, cards]);

  return (
    <Frame fullScreen={fullScreen} onToggle={toggleFullScreen}>
      <Box ref={box} onFocus={markFocus} sx={styles.map} />
      {map ? (
        <>
          <OnMap map={map} place={city.airport} anchor="bottom" layer={LAYERS.area}>
            <Box role="img" aria-label="Airport" sx={[styles.pin, styles.airport]}>
              <Box sx={styles.head}><FlightOutlined fontSize="inherit" /></Box>
              <Stem height={10} />
            </Box>
          </OnMap>
          {areaStays.map((entry) => {
            const { center } = city.areas[entry.area];
            const { offset, crowded } = layout[entry.title] ?? {};
            const Icon = stayIcons[entry.icon];
            const chosen = entry === shown;
            const houseEvents = events.filter((event) => event.area === entry.area);
            return (
              <Fragment key={entry.title}>
                <OnMap
                  map={map}
                  place={center}
                  offset={offset}
                  layer={LAYERS.area}
                  hidden={crowded && !chosen && (isClose || moved)}
                >
                  <ButtonBase
                    ref={measure(entry.title)}
                    disableRipple
                    aria-pressed={cards.includes(entry) ? chosen : undefined}
                    onClick={open(entry, "hotels")}
                    sx={[styles.areaName, chosen && styles.chosen]}
                  >
                    {Icon ? <Icon /> : null}
                    {entry.title}
                    <TapVibration />
                  </ButtonBase>
                </OnMap>
                {houseEvents.length > 0 ? (
                  <OnMap
                    map={map}
                    place={center}
                    offset={layout[entry.area]?.offset}
                    layer={LAYERS.event}
                    hidden={placesFirst && layout[entry.area]?.crowded}
                  >
                    <Box ref={measure(entry.area)} sx={styles.house}>
                      {houseEvents.map((event) => (
                        <ButtonBase
                          key={event.title}
                          disableRipple
                          onClick={open(event, "schedule")}
                          sx={[styles.houseEvent, eventColor(event)]}
                        >
                          <Box sx={[styles.head, styles.smallHead]}><EventStop icon={event.icon} /></Box>
                          <Box component="span" sx={[styles.sign, halo]}>{event.title}</Box>
                          <TapVibration />
                        </ButtonBase>
                      ))}
                      {chosen && entry.areaNote ? <Box sx={[styles.note, halo]}>{entry.areaNote}</Box> : null}
                    </Box>
                  </OnMap>
                ) : null}
              </Fragment>
            );
          })}
          {pins.map((entry) => {
            const spot = layout[entry.title];
            const { lift = SHORTEST_STEM, side = "right" } = spot ?? {};
            const name = (
              <Box
                ref={measure(entry.title)}
                component="span"
                sx={[styles.sign, styles.pinSign, styles[side], entry === shown ? styles.shownSign : halo]}
              >
                {entry.title}
                {/* The sign sticks out of its button. */}
                {entry === shown ? null : <TapVibration />}
              </Box>
            );
            return (
              <OnMap
                key={entry.title}
                map={map}
                place={entry.place}
                anchor="bottom"
                layer={entry === shown ? LAYERS.shown : LAYERS.event - lift}
                hidden={entry !== shown && (!spot || (placesFirst && spot.crowded))}
              >
                <Box sx={[styles.pin, eventColor(entry)]}>
                  {entry === shown ? (
                    <Box sx={styles.pinButton}>
                      {entry.photo ? (
                        <Box component="img" src={weddingPhotoUrl(entry.photo)} alt="" sx={[styles.head, styles.photoHead]} />
                      ) : (
                        <Box sx={[styles.head, styles.photoHead]}><Favorite fontSize="inherit" /></Box>
                      )}
                      {name}
                    </Box>
                  ) : (
                    <ButtonBase disableRipple onClick={open(entry, "schedule")} sx={styles.pinButton}>
                      <Box sx={styles.head}><EventStop icon={entry.icon} /></Box>
                      <TapVibration />
                      {name}
                    </ButtonBase>
                  )}
                  <Stem height={lift} />
                </Box>
              </OnMap>
            );
          })}
          {hearts.map((entry) => (
            <OnMap key={entry.title} map={map} place={entry.place} layer={LAYERS.favorite}>
              <Tooltip title={entry.title} disableTouchListener>
                <ButtonBase
                  ref={measure(entry.title)}
                  disableRipple
                  onClick={open(entry, "things-to-do")}
                  sx={styles.heart}
                >
                  <Box sx={[styles.head, styles.favorite, mainHearts.includes(entry) ? styles.smallHead : styles.tinyHead]}>
                    <Favorite fontSize="inherit" />
                  </Box>
                  <TapVibration />
                </ButtonBase>
              </Tooltip>
            </OnMap>
          ))}
          {route ? (
            <OnMap
              map={map}
              place={route.path[layout[ROUTE]?.index ?? route.arrival]}
              offset={layout[ROUTE]?.offset}
              layer={LAYERS.area}
              hidden={layout[ROUTE]?.crowded}
            >
              <Box ref={measure(ROUTE)} sx={styles.time}>
                <FlightOutlined />
                <div><span>~{shown.airportMinutes} min</span> <span>from {city.airportName}</span></div>
              </Box>
            </OnMap>
          ) : null}
        </>
      ) : null}
      <Credit {...mapCredit} />
      {map && moved ? (
        <Button size="small" variant="outlined" color="secondary" startIcon={<Replay />} onClick={reset} sx={styles.reset}>
          Reset
        </Button>
      ) : null}
      {peek?.selected === selected ? <Peek entry={peek.entry} page={peek.page} onClose={closePeek} /> : null}
    </Frame>
  );
}

const placeShape = PropTypes.shape({
  title: PropTypes.string,
  place: PropTypes.arrayOf(PropTypes.number),
  area: PropTypes.string,
  airportMinutes: PropTypes.number,
});

WeddingMap.propTypes = {
  city: PropTypes.shape({
    data: PropTypes.object.isRequired,
    areas: PropTypes.object.isRequired,
    airport: PropTypes.arrayOf(PropTypes.number).isRequired,
    airportName: PropTypes.string.isRequired,
  }).isRequired,
  stays: PropTypes.arrayOf(PropTypes.shape({
    title: PropTypes.string.isRequired,
    icon: PropTypes.string,
    area: PropTypes.string,
    areaNote: PropTypes.string,
  })).isRequired,
  events: PropTypes.arrayOf(placeShape).isRequired,
  favorites: PropTypes.arrayOf(placeShape).isRequired,
  // What the page has cards for, which are the stays or the favorites.
  cards: PropTypes.arrayOf(placeShape).isRequired,
  selected: PropTypes.number.isRequired,
  timesRepicked: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  onFail: PropTypes.func.isRequired,
};
