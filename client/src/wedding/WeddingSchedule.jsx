import { useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Box, Button, Chip, Link, Tab, Tabs, Typography, createSvgIcon } from "@mui/material";
import {
  AccessTimeOutlined,
  CelebrationOutlined,
  CheckroomOutlined,
  DirectionsCarOutlined,
  DirectionsOutlined,
  InfoOutlined,
  LocalBarOutlined,
  LockOutlined,
  PlaceOutlined,
  RestaurantOutlined,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { weddingPhotoUrl } from "./api.js";
import { Rose } from "./Ornament.jsx";
import { countdown, daysUntil, formatDate } from "./schedule.js";
import { WeddingPage, mapsUrl } from "./Wedding.jsx";

const STOP_SIZE = 48;
const STOP_TOP = 12;

const RingsIcon = createSvgIcon(
  <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <circle cx="8" cy="15" r="5.5" />
    <circle cx="16" cy="15" r="5.5" />
    <path d="M6.2 3.5h3.6l1.7 2.3L8 9.3 4.5 5.8z" />
  </g>,
  "Rings",
);

const icons = {
  rings: RingsIcon,
  drinks: LocalBarOutlined,
  party: CelebrationOutlined,
};

const notes = [
  { key: "details", Icon: InfoOutlined },
  { key: "dressCode", Icon: CheckroomOutlined },
  { key: "food", Icon: RestaurantOutlined },
  { key: "parking", Icon: DirectionsCarOutlined },
];

const styles = {
  timeline: {
    position: "relative",
    // The stops' own padding already leaves space above them.
    marginTop: "-16px",
    marginBottom: "8px",
  },
  track: {
    position: "absolute",
    top: `${STOP_TOP + STOP_SIZE / 2 - 1}px`,
    height: "2px",
    backgroundColor: "divider",
  },
  trackFill: {
    height: "100%",
    backgroundColor: "secondary.main",
    transition: "width 0.4s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  tab: {
    minWidth: 0,
    padding: `${STOP_TOP}px 4px 8px`,
    justifyContent: "flex-start",
    color: "text.primary",
    textTransform: "none",
    letterSpacing: "normal",
  },
  stop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: `${STOP_SIZE}px`,
    height: `${STOP_SIZE}px`,
    marginBottom: "8px",
    border: 2,
    borderColor: "divider",
    borderRadius: "50%",
    backgroundColor: "background.paper",
    color: "text.secondary",
    fontSize: "26px",
    transition: "all 0.3s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    // Only for a mouse, because a tap would leave the outline on after swiping away.
    "@media (hover: hover)": {
      ".MuiTab-root:not(.Mui-selected):hover > &": { borderColor: "secondary.main", color: "secondary.main" },
    },
    ".Mui-focusVisible > &": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "3px" },
  },
  reachedStop: {
    borderColor: "secondary.main",
    color: "secondary.main",
  },
  selectedStop: {
    borderColor: "secondary.main",
    backgroundColor: "secondary.main",
    color: "secondary.contrastText",
    transform: "scale(1.12)",
  },
  stopTitle: {
    lineHeight: 1.3,
  },
  // Phones swipe between the cards, and see the edge of the next one.
  cards: {
    // Each card's offsetLeft is measured from here.
    position: "relative",
    display: "flex",
    alignItems: { xs: "flex-start", md: "stretch" },
    gap: "12px",
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
    marginX: { xs: "-8px", sm: 0 },
  },
  card: {
    display: { xs: "flex", md: "grid" },
    flexDirection: "column",
    gridTemplate: '"media text" 1fr "buttons text" auto / 56% 1fr',
    flex: { xs: "0 0 calc(100% - 24px)", sm: "0 0 100%" },
    scrollSnapAlign: "start",
    scrollSnapStop: "always",
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    overflow: "hidden",
    textAlign: "left",
    "&:only-child": { flexBasis: "100%" },
  },
  media: {
    position: "relative",
    gridArea: "media",
  },
  photo: {
    display: "block",
    width: "100%",
    height: { md: "100%" },
    aspectRatio: "16 / 9",
    objectFit: "cover",
  },
  roses: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "secondary.main",
    background: ({ palette }) => {
      const tint = (amount) => alpha(palette.secondary.main, amount);
      return `linear-gradient(135deg, ${tint(0.06)}, ${tint(0.24)})`;
    },
    "& > :not(:nth-of-type(2))": { opacity: 0.45 },
  },
  chips: {
    position: "absolute",
    top: "12px",
    left: "12px",
    display: "flex",
    gap: "8px",
    "& > .MuiChip-root": { backgroundColor: "background.paper" },
  },
  credit: {
    position: "absolute",
    right: 0,
    bottom: 0,
    padding: "2px 8px",
    borderTopLeftRadius: "6px",
    color: "common.white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    textDecorationColor: "inherit",
  },
  text: {
    gridArea: "text",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "12px",
    padding: { xs: "16px", sm: "24px", md: "16px 24px" },
  },
  title: {
    fontSize: "1.8rem",
    lineHeight: 1.2,
  },
  row: {
    display: "flex",
    gap: "12px",
    "& > svg": { marginTop: "2px", color: "secondary.main" },
  },
  strong: {
    fontWeight: 500,
  },
  lines: {
    whiteSpace: "pre-line",
    textWrap: "pretty",
  },
  buttons: {
    gridArea: "buttons",
    display: "flex",
    gap: "8px",
    padding: { xs: "0 16px 16px", sm: "0 24px 24px", md: "24px" },
    "& > *": { flex: 1, minHeight: "44px" },
  },
};

function EventCard({ event }) {
  const when = countdown(event.date);
  const directions = event.address && mapsUrl(`${event.venue}, ${event.address}`);
  return (
    <>
      <Box sx={styles.media}>
        {event.photo ? (
          <Box component="img" src={weddingPhotoUrl(event.photo)} alt="" sx={styles.photo} />
        ) : (
          <Box sx={{ ...styles.photo, ...styles.roses }}>
            <Rose size={64} />
            <Rose size={112} />
            <Rose size={64} />
          </Box>
        )}
        <Box sx={styles.chips}>
          {when ? <Chip size="small" label={when} /> : null}
          {event.private ? <Chip size="small" icon={<LockOutlined />} label="Private event" /> : null}
        </Box>
        {event.photoCredit ? (
          <Link variant="caption" href={event.photoCredit.url} sx={styles.credit}>
            {event.photoCredit.label}
          </Link>
        ) : null}
      </Box>
      <Box sx={styles.text}>
        <Typography variant="h4" component="h3" sx={styles.title}>{event.title}</Typography>
        <Box sx={styles.row}>
          <AccessTimeOutlined />
          <div>
            <Typography sx={styles.strong}>{formatDate(event.date, "long")}</Typography>
            <Typography>{event.time}</Typography>
          </div>
        </Box>
        <Box sx={styles.row}>
          <PlaceOutlined />
          <div>
            <Typography sx={styles.strong}>{event.venue}</Typography>
            {directions ? (
              <Link color="secondary" href={directions} sx={styles.lines}>
                {event.address.replace(", ", ",\n")}
              </Link>
            ) : null}
          </div>
        </Box>
        {notes.filter(({ key }) => event[key]).map(({ key, Icon }) => (
          <Box key={key} sx={styles.row}>
            <Icon />
            <Typography sx={styles.lines}>{event[key]}</Typography>
          </Box>
        ))}
      </Box>
      {directions || event.link ? (
        <Box sx={styles.buttons}>
          {directions ? (
            <Button variant="contained" color="secondary" startIcon={<DirectionsOutlined />} href={directions}>
              Directions
            </Button>
          ) : null}
          {event.link ? (
            <Button variant="outlined" color="secondary" href={event.link.url}>{event.link.label}</Button>
          ) : null}
        </Box>
      ) : null}
    </>
  );
}

const linkShape = PropTypes.shape({ label: PropTypes.string.isRequired, url: PropTypes.string.isRequired });

const eventShape = PropTypes.shape({
  title: PropTypes.string.isRequired,
  icon: PropTypes.oneOf(Object.keys(icons)),
  date: PropTypes.string.isRequired,
  time: PropTypes.string.isRequired,
  venue: PropTypes.string.isRequired,
  address: PropTypes.string,
  details: PropTypes.string,
  dressCode: PropTypes.string,
  food: PropTypes.string,
  parking: PropTypes.string,
  photo: PropTypes.string,
  photoCredit: linkShape,
  link: linkShape,
  private: PropTypes.bool,
});

EventCard.propTypes = {
  event: eventShape.isRequired,
};

function Timeline({ events }) {
  // Opens on the next event, or the first one once they're all over.
  const [selected, setSelected] = useState(() => Math.max(events.findIndex((event) => daysUntil(event.date) >= 0), 0));
  const cards = useRef(null);
  const firstShown = useRef(selected);
  const last = events.length - 1;

  const scrollToCard = (index, behavior) => {
    cards.current.scrollTo({ left: cards.current.children[index].offsetLeft, behavior });
  };

  useLayoutEffect(() => scrollToCard(firstShown.current, "instant"), []);

  // The timeline follows the cards, so a tap, a swipe and the arrow keys all work the same way.
  const handleScroll = ({ currentTarget: { scrollLeft, scrollWidth, clientWidth } }) => {
    setSelected(Math.round((scrollLeft / (scrollWidth - clientWidth)) * last) || 0);
  };

  // The line runs between the middles of the first and last stops.
  const lineEnd = `${50 / events.length}%`;
  return (
    <>
      <Box sx={styles.timeline}>
        <Box sx={styles.track} style={{ left: lineEnd, right: lineEnd }}>
          <Box sx={styles.trackFill} style={{ width: last > 0 ? `${(100 * selected) / last}%` : 0 }} />
        </Box>
        <Tabs
          value={selected}
          onChange={(_, index) => scrollToCard(index)}
          variant="fullWidth"
          selectionFollowsFocus
          aria-label="Events"
          slotProps={{ indicator: { hidden: true } }}
        >
          {events.map((event, index) => {
            const Icon = icons[event.icon];
            return (
              <Tab
                key={event.title}
                disableRipple
                id={"schedule-tab-" + index}
                aria-controls={"schedule-event-" + index}
                sx={styles.tab}
                label={
                  <>
                    <Box
                      sx={[
                        styles.stop,
                        index < selected && styles.reachedStop,
                        index === selected && styles.selectedStop,
                      ]}
                    >
                      {Icon ? <Icon fontSize="inherit" /> : <Rose size={28} />}
                    </Box>
                    <Typography component="span" variant="body2">{formatDate(event.date, "short")}</Typography>
                    <Typography component="span" variant="h6" sx={styles.stopTitle}>{event.title}</Typography>
                  </>
                }
              />
            );
          })}
        </Tabs>
      </Box>
      <Box ref={cards} sx={styles.cards} onScroll={handleScroll}>
        {events.map((event, index) => (
          <Box
            key={event.title}
            role="tabpanel"
            id={"schedule-event-" + index}
            aria-labelledby={"schedule-tab-" + index}
            inert={index !== selected}
            sx={styles.card}
          >
            <EventCard event={event} />
          </Box>
        ))}
      </Box>
    </>
  );
}

Timeline.propTypes = {
  events: PropTypes.arrayOf(eventShape).isRequired,
};

export default function WeddingSchedule() {
  const { content } = useOutletContext();
  const events = Array.isArray(content.schedule) ? content.schedule : [];
  return (
    <WeddingPage title="Schedule">
      {events.length > 0 ? <Timeline events={events} /> : <Typography variant="body1">Coming soon.</Typography>}
    </WeddingPage>
  );
}
