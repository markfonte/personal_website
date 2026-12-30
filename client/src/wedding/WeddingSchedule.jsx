import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Chip, Typography, createSvgIcon } from "@mui/material";
import {
  AccessTimeOutlined,
  CelebrationOutlined,
  CheckroomOutlined,
  DirectionsCarOutlined,
  HomeOutlined,
  InfoOutlined,
  LocalBarOutlined,
  LockOutlined,
  PlaceOutlined,
  PoolOutlined,
  RestaurantOutlined,
  RoomServiceOutlined,
} from "@mui/icons-material";
import { Rose } from "./Ornament.jsx";
import PhotoCard, { AddressLink, CardRow, linkShape } from "./PhotoCard.jsx";
import { fitLabel } from "./Stops.jsx";
import SwipeCards from "./SwipeCards.jsx";
import { countdown, formatDate, isUpcoming } from "./schedule.js";
import { WeddingPage, mapsUrl } from "./Wedding.jsx";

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
  home: HomeOutlined,
  swim: PoolOutlined,
  dinner: RoomServiceOutlined,
};

const notes = [
  { key: "details", Icon: InfoOutlined },
  { key: "dressCode", Icon: CheckroomOutlined },
  { key: "food", Icon: RestaurantOutlined },
  { key: "parking", Icon: DirectionsCarOutlined },
];

const styles = {
  stopDate: {
    textWrap: "balance",
  },
  stopTitle: {
    lineHeight: 1.3,
  },
  strong: {
    fontWeight: 500,
  },
  privateEvent: {
    color: "gold.main",
    borderColor: "currentColor",
    "& .MuiChip-icon": { color: "inherit" },
  },
};

export function EventStop({ icon }) {
  const Icon = icons[icon];
  return Icon ? <Icon fontSize="inherit" /> : <Rose size={28} />;
}

EventStop.propTypes = {
  icon: PropTypes.oneOf(Object.keys(icons)),
};

// A brief card leaves out what a guest can look up on the Schedule page later.
export function EventCard({ event, brief = false, titleRef }) {
  const when = countdown(event.date);
  const directions = !brief && event.address && mapsUrl(`${event.venue}, ${event.address}`);
  return (
    <PhotoCard
      title={event.title}
      titleComponent="h3"
      titleRef={titleRef}
      photo={event.photo}
      shortPhoto={brief}
      photoCredit={event.photoCredit}
      chips={
        <>
          {when ? <Chip size="small" label={when} /> : null}
          {event.private ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<LockOutlined />}
              label="Private event"
              sx={styles.privateEvent}
            />
          ) : null}
        </>
      }
      directions={directions}
      link={brief ? undefined : event.link}
    >
      <CardRow Icon={AccessTimeOutlined}>
        <Typography sx={styles.strong}>{formatDate(event.date, "long")}</Typography>
        <Typography>{event.time}</Typography>
      </CardRow>
      <CardRow Icon={PlaceOutlined}>
        <Typography sx={styles.strong}>{event.venue}</Typography>
        {directions ? <AddressLink address={event.address} href={directions} /> : null}
      </CardRow>
      {notes.filter(({ key }) => event[key] && (key === "details" || !brief)).map(({ key, Icon }) => (
        <CardRow key={key} Icon={Icon} link={key === "parking" ? event.parkingLink : undefined}>{event[key]}</CardRow>
      ))}
    </PhotoCard>
  );
}

EventCard.propTypes = {
  event: PropTypes.shape({
    title: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    venue: PropTypes.string.isRequired,
    address: PropTypes.string,
    details: PropTypes.string,
    dressCode: PropTypes.string,
    food: PropTypes.string,
    parking: PropTypes.string,
    parkingLink: linkShape,
    photo: PropTypes.string,
    photoCredit: linkShape,
    link: linkShape,
    private: PropTypes.bool,
  }).isRequired,
  brief: PropTypes.bool,
  titleRef: PropTypes.shape({ current: PropTypes.object }),
};

export default function WeddingSchedule() {
  const { content } = useOutletContext();
  const events = Array.isArray(content.schedule) ? content.schedule : [];
  // Opens on the next event, or the first one once they're all over.
  const next = Math.max(events.findIndex(isUpcoming), 0);
  const labelSize = (variant) => ({ typography }) => ({
    fontSize: fitLabel(typography[variant].fontSize, events.length),
  });
  return (
    <WeddingPage title="Schedule">
      {events.length > 0 ? (
        <SwipeCards
          id="schedule"
          label="Events"
          items={events}
          start={next}
          line
          renderStop={(event) => <EventStop icon={event.icon} />}
          renderLabel={(event) => (
            <>
              <Typography component="span" variant="body2" sx={[styles.stopDate, labelSize("body2")]}>
                {formatDate(event.date, "short")}
              </Typography>
              <Typography component="span" variant="h6" sx={[styles.stopTitle, labelSize("h6")]}>
                {event.title}
              </Typography>
            </>
          )}
          renderCard={(event) => <EventCard event={event} />}
        />
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}
