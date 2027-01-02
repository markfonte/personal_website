import PropTypes from "prop-types";
import { Link as RouterLink, useOutletContext, useSearchParams } from "react-router";
import { Box, Chip, Typography } from "@mui/material";
import {
  AccessTimeOutlined,
  CelebrationOutlined,
  CheckroomOutlined,
  ConfirmationNumberOutlined,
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
import { StopText } from "../shared/Stops.jsx";
import { appShape } from "./AppListing.jsx";
import { listOf } from "./groups.js";
import { RingsIcon } from "./icons.jsx";
import { mapsUrl } from "./mapsUrl.js";
import { Rose } from "./Ornament.jsx";
import { toTop } from "./PageButton.jsx";
import PhotoCard, { AddressLink, CardRow, linkShape } from "./PhotoCard.jsx";
import RememberedCards from "./RememberedCards.jsx";
import { hasReplied } from "./rsvpEvents.js";
import { countdown, formatDate, isUpcoming, openingEvent, startText } from "./schedule.js";
import WeddingPage from "./WeddingPage.jsx";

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
  { key: "tickets", Icon: ConfirmationNumberOutlined },
];

const styles = {
  whenAndWhere: {
    display: "grid",
    gridTemplateColumns: { sm: "auto 1fr" },
    gap: "12px 32px",
  },
  strong: {
    fontWeight: 500,
  },
  privateEvent: {
    color: "gold.main",
    borderColor: "currentColor",
    "& .MuiChip-icon": { color: "inherit" },
  },
  // Makes the small chip easier to tap.
  rsvp: {
    position: "relative",
    "&::after": { content: '""', position: "absolute", inset: "-10px" },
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
export function EventCard({ event, brief = false, askToReply = false, titleRef }) {
  const when = countdown(event.date);
  const hasRsvp = event.main || event.rsvp;
  const directions = !brief && event.address && mapsUrl(`${event.venue}, ${event.address}`);
  return (
    <PhotoCard
      title={event.title}
      titleComponent="h3"
      titleRef={titleRef}
      photo={event.photo}
      photoPosition={event.photoPosition}
      chips={
        <>
          {when ? <Chip size="small" variant="outlined" label={when} /> : null}
          {event.private ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<LockOutlined />}
              label="Private event"
              sx={styles.privateEvent}
            />
          ) : null}
          {hasRsvp ? null : <Chip size="small" variant="outlined" label="No RSVP needed" />}
          {hasRsvp && askToReply ? (
            <Chip
              component={RouterLink}
              to="/ellie/rsvp"
              onClick={toTop}
              clickable
              size="small"
              variant="outlined"
              color="secondary"
              label="Please RSVP"
              sx={styles.rsvp}
            />
          ) : null}
        </>
      }
      directions={directions}
      link={brief ? undefined : event.link}
      app={brief ? undefined : event.app}
    >
      <Box sx={styles.whenAndWhere}>
        <CardRow Icon={AccessTimeOutlined}>
          <Typography sx={styles.strong}>{formatDate(event.date, "long")}</Typography>
          <Typography>{event.time}</Typography>
        </CardRow>
        <CardRow Icon={PlaceOutlined}>
          <Typography sx={styles.strong}>{event.venue}</Typography>
          {directions ? <AddressLink address={event.address} href={directions} /> : null}
          {event.addressNote ? <Typography>{event.addressNote}</Typography> : null}
        </CardRow>
      </Box>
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
    starts: PropTypes.string,
    time: PropTypes.string.isRequired,
    venue: PropTypes.string.isRequired,
    address: PropTypes.string,
    addressNote: PropTypes.string,
    details: PropTypes.string,
    dressCode: PropTypes.string,
    food: PropTypes.string,
    parking: PropTypes.string,
    parkingLink: linkShape,
    tickets: PropTypes.string,
    app: appShape,
    photo: PropTypes.string,
    photoPosition: PropTypes.string,
    link: linkShape,
    private: PropTypes.bool,
    main: PropTypes.bool,
    rsvp: PropTypes.string,
  }).isRequired,
  brief: PropTypes.bool,
  askToReply: PropTypes.bool,
  titleRef: PropTypes.shape({ current: PropTypes.object }),
};

export default function WeddingSchedule() {
  const { content, guest } = useOutletContext();
  const [params] = useSearchParams();
  const events = listOf(content.schedule);
  const askToReply = content.rsvpOpen && !(guest && hasReplied(content, guest.party));
  return (
    <WeddingPage title="Schedule">
      {events.length > 0 ? (
        <RememberedCards
          id="schedule"
          label="Events"
          items={events}
          start={openingEvent(events, params.get("open"))}
          line
          level
          renderStop={(event) => <EventStop icon={event.icon} />}
          renderLabel={(event) => (
            <StopText top={startText(event)} title={event.title} count={events.length} />
          )}
          renderCard={(event) => <EventCard event={event} askToReply={askToReply && isUpcoming(event)} />}
        />
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}
