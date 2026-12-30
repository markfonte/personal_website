import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useOutletContext } from "react-router";
import { Box, Button, Grow, Typography } from "@mui/material";
import weddingCover from "../static/photos/wedding_cover.webp";
import { weddingPhotoUrl } from "./api.js";
import { weddingPages } from "./pages.js";
import { askedEventShape, isAnyoneComing } from "./rsvpEvents.js";
import { Attendance, SavedMessage } from "./WeddingRsvpSummary.jsx";

// Worth a look once a guest knows they're coming.
const TRIP_PAGES = ["schedule", "hotels", "things-to-do"];

const styles = {
  event: {
    marginTop: "12px",
  },
  photo: {
    alignSelf: "center",
    maxWidth: "100%",
    maxHeight: "300px",
    borderRadius: "6px",
  },
  pages: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
  },
};

export default function RsvpThanks({ events, guests }) {
  const { content } = useOutletContext();
  const [photo] = useState(() => {
    const photos = Array.isArray(content.photos) ? content.photos : [];
    return photos[Math.floor(Math.random() * photos.length)];
  });
  const tripPages = isAnyoneComing(events, guests)
    ? weddingPages.filter((page) => TRIP_PAGES.includes(page.segment) && content[page.segment]?.length > 0)
    : [];

  return (
    <>
      <div>
        <SavedMessage>Thank you! Your RSVP is saved.</SavedMessage>
        {events.map((event) => (
          <Box key={event.step} sx={styles.event}>
            <Typography variant="h6" component="h4">{event.title}</Typography>
            <Attendance event={event} guests={guests} />
          </Box>
        ))}
      </div>
      <Grow in>
        <Box
          component="img"
          src={photo ? weddingPhotoUrl(photo.file) : weddingCover}
          alt={photo?.caption || "Ellie and Mark"}
          sx={styles.photo}
        />
      </Grow>
      {tripPages.length > 0 ? (
        <>
          <Typography variant="h6" component="h4">Plan your trip</Typography>
          <Box sx={styles.pages}>
            {tripPages.map((page) => (
              <Button key={page.path} component={Link} to={page.path} variant="outlined" color="secondary">
                {page.name}
              </Button>
            ))}
          </Box>
        </>
      ) : null}
    </>
  );
}

RsvpThanks.propTypes = {
  events: PropTypes.arrayOf(askedEventShape).isRequired,
  guests: PropTypes.arrayOf(PropTypes.shape({ attending: PropTypes.bool })).isRequired,
};
