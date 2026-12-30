import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Box, Typography } from "@mui/material";
import { FavoriteBorder, PlaceOutlined } from "@mui/icons-material";
import { weddingPhotoUrl } from "./api.js";
import { Rose } from "./Ornament.jsx";
import PhotoCard, { AddressLink, CardRow, linkShape } from "./PhotoCard.jsx";
import SwipeCards from "./SwipeCards.jsx";
import { WeddingPage, mapsUrl } from "./Wedding.jsx";

const styles = {
  group: {
    "& + &": { marginTop: "40px" },
  },
  heading: {
    marginBottom: "24px",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  name: {
    fontSize: { xs: "0.75rem", sm: "0.9rem" },
    lineHeight: 1.25,
    textWrap: "balance",
  },
};

// An entry with only a heading starts a new group.
function groupPlaces(entries) {
  const groups = [];
  for (const entry of entries) {
    if (entry.heading || groups.length === 0) {
      groups.push({ heading: entry.heading, places: [] });
    }
    if (!entry.heading) {
      groups.at(-1).places.push(entry);
    }
  }
  return groups.filter((group) => group.places.length > 0);
}

function PlaceCard({ place, titleComponent }) {
  const directions = place.address && mapsUrl(place.address);
  return (
    <PhotoCard
      title={place.title}
      titleComponent={titleComponent}
      photo={place.photo}
      photoCredit={place.photoCredit}
      directions={directions}
      link={place.link}
    >
      {place.subtitle ? <Typography color="text.secondary">{place.subtitle}</Typography> : null}
      {place.details ? <CardRow Icon={FavoriteBorder}>{place.details}</CardRow> : null}
      {directions ? (
        <CardRow Icon={PlaceOutlined}>
          <AddressLink address={place.address} href={directions} />
        </CardRow>
      ) : null}
    </PhotoCard>
  );
}

PlaceCard.propTypes = {
  place: PropTypes.shape({
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string,
    address: PropTypes.string,
    details: PropTypes.string,
    photo: PropTypes.string,
    photoCredit: linkShape,
    link: linkShape,
  }).isRequired,
  titleComponent: PropTypes.string.isRequired,
};

export default function WeddingThingsToDo() {
  const { content } = useOutletContext();
  const entries = Array.isArray(content["things-to-do"]) ? content["things-to-do"] : [];
  const groups = groupPlaces(entries);
  return (
    <WeddingPage title="Things To Do">
      {groups.length > 0 ? (
        groups.map(({ heading, places }, index) => (
          <Box key={index} sx={styles.group}>
            {heading ? (
              <Typography variant="h5" component="h3" color="secondary" sx={styles.heading}>{heading}</Typography>
            ) : null}
            <SwipeCards
              id={"places-" + index}
              label={heading || "Places"}
              items={places}
              stopSize={64}
              renderStop={(place) => place.photo ? (
                <Box component="img" src={weddingPhotoUrl(place.photo)} alt="" sx={styles.thumbnail} />
              ) : (
                <Rose size={32} />
              )}
              renderLabel={(place) => (
                <Typography component="span" variant="body2" sx={styles.name}>{place.title}</Typography>
              )}
              renderCard={(place) => <PlaceCard place={place} titleComponent={heading ? "h4" : "h3"} />}
            />
          </Box>
        ))
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}
