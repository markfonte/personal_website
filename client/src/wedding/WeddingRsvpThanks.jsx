import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Box, Button, Grow, Typography } from "@mui/material";
import { coverPhoto } from "./coverPhoto.js";
import PageButton from "./PageButton.jsx";
import { weddingPages } from "./pages.js";
import { askedEventShape, isAnyoneComing } from "./rsvpEvents.js";
import { bordered, tint } from "./styles.js";
import { Attendance, SavedMessage } from "./WeddingRsvpSummary.jsx";

// Worth a look once a guest knows they're coming.
const TRIP_PAGES = ["schedule", "hotels", "things-to-do", "faqs"];

const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
    marginBottom: "12px",
  },
  answers: {
    ...bordered,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    marginTop: "16px",
    padding: "16px",
    backgroundColor: tint(0.08),
  },
  updateNote: {
    marginTop: "12px",
    textWrap: "balance",
  },
  photo: {
    width: "100%",
    borderRadius: "12px",
  },
  pages: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
    marginTop: "12px",
  },
};

export default function RsvpThanks({ events, guests, onUpdate }) {
  const { content } = useOutletContext();
  const tripPages = isAnyoneComing(events, guests)
    ? weddingPages.filter((page) => TRIP_PAGES.includes(page.segment) && content[page.segment]?.length > 0)
    : [];

  return (
    <Box sx={styles.root}>
      <div>
        <SavedMessage>Thank you! Your RSVP is saved.</SavedMessage>
        <Box sx={styles.answers}>
          {events.map((event) => (
            <div key={event.step}>
              <Typography variant="h6" component="h4">{event.title}</Typography>
              <Attendance event={event} guests={guests} />
            </div>
          ))}
          <Typography variant="body1" sx={styles.updateNote}>
            You can come back to update your answers at any time.
          </Typography>
          <Button variant="outlined" color="secondary" onClick={onUpdate}>Update your RSVP</Button>
        </Box>
      </div>
      <Grow in>
        <Box
          component="img"
          src={coverPhoto.src}
          alt={coverPhoto.alt}
          sx={styles.photo}
        />
      </Grow>
      {tripPages.length > 0 ? (
        <div>
          <Typography variant="h6" component="h4">Plan your trip</Typography>
          <Box sx={styles.pages}>
            {tripPages.map((page) => <PageButton key={page.path} to={page.path}>{page.name}</PageButton>)}
          </Box>
        </div>
      ) : null}
    </Box>
  );
}

RsvpThanks.propTypes = {
  events: PropTypes.arrayOf(askedEventShape).isRequired,
  guests: PropTypes.arrayOf(PropTypes.shape({ attending: PropTypes.bool })).isRequired,
  onUpdate: PropTypes.func.isRequired,
};
