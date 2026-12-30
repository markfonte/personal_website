import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Map as CityMap, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { Box, Button, ButtonBase, IconButton, Tooltip, Typography, useTheme } from "@mui/material";
import { Close, Favorite, FlightOutlined, Replay } from "@mui/icons-material";
import { weddingPhotoUrl } from "./api.js";
import { airportRoute, framed, nearby } from "./cityMap.js";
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
import { mapStyle, selectArea, showRoute } from "./mapStyle.js";
import { PageLink } from "./PageButton.jsx";
import { Credit } from "./PhotoCard.jsx";
import { formatDate } from "./schedule.js";
import { EventStop } from "./WeddingSchedule.jsx";

setWorkerUrl(workerUrl);

// The camera for the whole city and for one area, with some room around them for signs.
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
// Long enough for the cards to slide past the areas in between.
const SETTLE_MS = 150;
const SMALL_HEAD = 26;
const TINY_HEAD = 18;
const TINY_HEART = 12;
// The corners taken by the zoom buttons, the reset button and the map's credit.
const ZOOM = { width: 45, height: 80 };
const RESET = { width: 100, height: 48 };
const CREDIT = { width: 160, height: 28 };
const ROUTE = "route";
// What covers what, where they meet. A pin on a longer stem goes behind the shorter ones.
const LAYERS = { favorite: 1, area: 2, event: 200 };

const mapCredit = { label: "Map: © OpenStreetMap", url: "https://www.openstreetmap.org/copyright" };

const halo = ({ palette }) => ({
  textShadow: Array(4).fill(`0 0 4px ${palette.background.paper}`).join(),
});

const focusOutline = {
  "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "2px", borderRadius: "6px" },
};

const styles = {
  map: {
    height: "100%",
    // Keeps the signs' layers below everything outside the map.
    isolation: "isolate",
    "&.maplibregl-map": { font: "inherit" },
    // A tap on the empty space in a sign goes to what's behind it.
    "& .maplibregl-marker": { pointerEvents: "none", "& button": { pointerEvents: "auto" } },
    "& .maplibregl-canvas": {
      outline: "none",
      "&.Mui-focusVisible:focus": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "-4px" },
    },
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
    top: HEAD / 2,
    width: "max-content",
    maxWidth: "80px",
    transform: "translateY(-50%)",
  },
  left: { right: `calc(50% + ${HEAD / 2 + GAP}px)`, textAlign: "right" },
  right: { left: `calc(50% + ${HEAD / 2 + GAP}px)`, textAlign: "left" },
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
    "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "2px" },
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
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    backgroundColor: "background.paper",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
    textAlign: "left",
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

function cameraFor(element, city, area, closest = []) {
  const views = isNarrow(element) ? NARROW : WIDE;
  const places = area
    ? [...area.outline, ...closest.flatMap(({ place }) => (place ? [place] : []))]
    : Object.values(city.areas).flatMap(({ outline }) => outline);
  return framed(places, area ? views.area : views.city, element.clientWidth, element.clientHeight);
}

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

function Peek({ entry, onClose }) {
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
      onKeyDown={({ key }) => key === "Escape" && onClose()}
      sx={styles.peek}
    >
      {photo ? <Box component="img" src={weddingPhotoUrl(photo)} alt="" sx={styles.peekPhoto} /> : null}
      <Box sx={styles.peekText}>
        <Typography variant="h6" component="p" sx={styles.peekTitle}>{title}</Typography>
        {date ? (
          <>
            <Typography variant="body2">{formatDate(date, "short")}, {time}</Typography>
            <Typography variant="body2" color="text.secondary">{venue}</Typography>
          </>
        ) : null}
        {subtitle ? <Typography variant="body2" color="text.secondary">{subtitle}</Typography> : null}
        <Typography variant="body2">
          <PageLink to={date ? `/ellie/schedule?open=${id}` : "/ellie/things-to-do"}>Details</PageLink>
        </Typography>
      </Box>
      <IconButton size="small" aria-label="Close" onClick={onClose}><Close fontSize="small" /></IconButton>
    </Box>
  );
}

Peek.propTypes = {
  entry: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default function LodgingMap({ city, stays, stayIcons, events, favorites, selected, timesRepicked, onSelect, onFail }) {
  const { palette: { mode } } = useTheme();
  const box = useRef(null);
  const [map, setMap] = useState(null);
  const [peek, setPeek] = useState(null);
  const [moved, setMoved] = useState(false);
  const openPeek = (entry) => ({ currentTarget }) => setPeek({ entry, selected, pin: currentTarget });
  const closePeek = () => {
    peek.pin.focus({ preventScroll: true });
    setPeek(null);
  };
  const stay = stays[selected];
  const area = city.areas[stay.area];
  const areaStays = useMemo(() => stays.filter((entry) => city.areas[entry.area]), [city, stays]);
  const [layout, setLayout] = useState({});
  // The parts of each sign to measure, by title.
  const signs = useRef({});
  const measure = (title) => (node) => {
    signs.current[title] = node;
  };
  // Their hearts are bigger than the rest.
  const closeFavorites = useMemo(() => nearby(city, stay.area, favorites), [city, stay, favorites]);
  const route = useMemo(() => (stay.airportMinutes && area ? airportRoute(city, area) : null), [city, stay, area]);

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

  const flyToStay = useCallback(() => {
    const closest = [...closeFavorites, ...nearby(city, stay.area, events)];
    map.flyTo({ ...cameraFor(box.current, city, area, closest), duration: FLIGHT_MS });
    setMoved(false);
  }, [map, city, stay, area, events, closeFavorites]);

  useEffect(() => {
    if (!map) {
      return undefined;
    }
    const timer = setTimeout(() => {
      selectArea(map, stay.area);
      showRoute(map, route?.path);
      flyToStay();
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [map, stay, route, flyToStay, timesRepicked]);

  const reset = () => {
    flyToStay();
    // The button goes away, so a keyboard goes on from the map.
    map.getCanvas().focus({ preventScroll: true });
  };

  useEffect(() => {
    // Only a guest's own drag or zoom comes with an event.
    const listener = map?.on("movestart", ({ originalEvent }) => originalEvent && setMoved(true));
    return () => listener?.unsubscribe();
  }, [map]);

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
      const at = (place) => map.project(place);
      const isSeen = ({ x, y }) => x > 0 && x < width && y > HEAD + SHORTEST_STEM && y < height;
      const areas = areaStays.map((entry) => {
        const { outline, center } = city.areas[entry.area];
        return { entry, center: at(center), outline: outline.map(at) };
      });
      const airport = at(city.airport);

      setLayout(arrange({
        frame: { x: 0, y: 0, width, height },
        fixed: [
          { x: width - CREDIT.width, y: height - CREDIT.height, ...CREDIT },
          { x: airport.x - HEAD / 2, y: airport.y - HEAD, width: HEAD, height: HEAD },
          ...favorites.map((entry) => {
            // Signs can cover the edge of a tiny head, but not its heart.
            const size = closeFavorites.includes(entry) ? SMALL_HEAD : TINY_HEART;
            return centeredOn(at(entry.place), { width: size, height: size });
          }),
          ...(isNarrow(box.current) ? [] : [{ x: width - ZOOM.width, y: 0, ...ZOOM }]),
          ...(moved ? [{ x: 0, y: 0, ...RESET }] : []),
        ],
        signs: [
          ...events.filter((event) => event.place && isSeen(at(event.place)))
            .map(({ title, place }) => ({ id: title, spots: pinSpots(at(place), sizeOf(title)) })),
          ...areas.map(({ entry, center, outline }) => ({
            id: entry.title,
            spots: nameSpots(center, outline, sizeOf(entry.title)),
            // A name on another area would look like that area's name.
            avoid: areas.filter((other) => other.entry !== entry).map((other) => boxAround(other.outline)),
            // Once an area is chosen, the names of the others matter least.
            rank: area && entry !== stay ? 2 : 0,
          })),
          ...areas.filter(({ entry }) => signs.current[entry.area])
            .map(({ entry, center, outline }) => ({ id: entry.area, spots: listSpots(center, outline, sizeOf(entry.area)) })),
          ...(route ? [{ id: ROUTE, spots: routeSpots(route.path.map(at), route.arrival, sizeOf(ROUTE)), rank: 1 }] : []),
        ],
      }));
    };
    tidy();
    const { unsubscribe } = map.on("moveend", tidy);
    return unsubscribe;
  }, [map, city, areaStays, stay, area, events, favorites, closeFavorites, route, moved]);

  useEffect(() => {
    if (!map) {
      return undefined;
    }
    const choose = ({ features, originalEvent }) => {
      const index = stays.findIndex((entry) => entry.area === features[0].properties.id);
      // A click on a sign gets here too.
      if (index >= 0 && originalEvent.target === map.getCanvas()) {
        onSelect(index);
      }
    };
    const cursor = (style) => () => {
      map.getCanvas().style.cursor = style;
    };
    const listeners = [
      map.on("click", "area", choose),
      map.on("mouseenter", "area", cursor("pointer")),
      map.on("mouseleave", "area", cursor("")),
    ];
    return () => listeners.forEach((listener) => listener.unsubscribe());
  }, [map, stays, onSelect]);

  return (
    <>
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
            const chosen = entry === stay;
            const houseEvents = events.filter((event) => event.area === entry.area);
            return (
              <Fragment key={entry.title}>
                <OnMap
                  map={map}
                  place={center}
                  offset={offset}
                  layer={LAYERS.area}
                  hidden={crowded && !chosen && Boolean(area || moved)}
                >
                  <ButtonBase
                    ref={measure(entry.title)}
                    disableRipple
                    aria-pressed={chosen}
                    onClick={() => onSelect(stays.indexOf(entry))}
                    sx={[styles.areaName, chosen && styles.chosen]}
                  >
                    {Icon ? <Icon /> : null}
                    {entry.title}
                  </ButtonBase>
                </OnMap>
                {houseEvents.length > 0 ? (
                  <OnMap map={map} place={center} offset={layout[entry.area]?.offset} layer={LAYERS.event}>
                    <Box ref={measure(entry.area)} sx={styles.house}>
                      {houseEvents.map((event) => (
                        <ButtonBase
                          key={event.title}
                          disableRipple
                          onClick={openPeek(event)}
                          sx={[styles.houseEvent, eventColor(event)]}
                        >
                          <Box sx={[styles.head, styles.smallHead]}><EventStop icon={event.icon} /></Box>
                          <Box component="span" sx={[styles.sign, halo]}>{event.title}</Box>
                        </ButtonBase>
                      ))}
                      {chosen && entry.areaNote ? <Box sx={[styles.note, halo]}>{entry.areaNote}</Box> : null}
                    </Box>
                  </OnMap>
                ) : null}
              </Fragment>
            );
          })}
          {events.filter((event) => event.place).map((event) => {
            const { lift = SHORTEST_STEM, side = "right" } = layout[event.title] ?? {};
            return (
              <OnMap
                key={event.title}
                map={map}
                place={event.place}
                anchor="bottom"
                layer={LAYERS.event - lift}
                hidden={!layout[event.title]}
              >
                <Box sx={[styles.pin, eventColor(event)]}>
                  <ButtonBase disableRipple onClick={openPeek(event)} sx={styles.pinButton}>
                    <Box sx={styles.head}><EventStop icon={event.icon} /></Box>
                    <Box ref={measure(event.title)} component="span" sx={[styles.sign, styles.pinSign, styles[side], halo]}>
                      {event.title}
                    </Box>
                  </ButtonBase>
                  <Stem height={lift} />
                </Box>
              </OnMap>
            );
          })}
          {favorites.map((entry) => (
            <OnMap key={entry.title} map={map} place={entry.place} layer={LAYERS.favorite}>
              <Tooltip title={entry.title} disableTouchListener>
                <ButtonBase disableRipple onClick={openPeek(entry)} sx={styles.heart}>
                  <Box sx={[styles.head, styles.favorite, closeFavorites.includes(entry) ? styles.smallHead : styles.tinyHead]}>
                    <Favorite fontSize="inherit" />
                  </Box>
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
                <div><span>~{stay.airportMinutes} min</span> <span>from {city.airportName}</span></div>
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
      {peek?.selected === selected ? <Peek entry={peek.entry} onClose={closePeek} /> : null}
    </>
  );
}

const placeShape = PropTypes.shape({
  title: PropTypes.string,
  place: PropTypes.arrayOf(PropTypes.number),
  area: PropTypes.string,
});

LodgingMap.propTypes = {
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
    airportMinutes: PropTypes.number,
  })).isRequired,
  stayIcons: PropTypes.objectOf(PropTypes.elementType).isRequired,
  events: PropTypes.arrayOf(placeShape).isRequired,
  favorites: PropTypes.arrayOf(placeShape).isRequired,
  selected: PropTypes.number.isRequired,
  timesRepicked: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  onFail: PropTypes.func.isRequired,
};
