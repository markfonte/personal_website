import PropTypes from "prop-types";
import { useOutletContext, useSearchParams } from "react-router";
import { Box, Typography } from "@mui/material";
import { FavoriteBorder, PlaceOutlined } from "@mui/icons-material";
import { stopLabel } from "../shared/Stops.jsx";
import { weddingPhotoUrl } from "./api.js";
import AppListing, { appShape } from "./AppListing.jsx";
import { groupEntries, linkedIndex, listOf } from "./groups.js";
import MapBox, { useCityMap } from "./MapBox.jsx";
import { mapsUrl } from "./mapsUrl.js";
import { Rose } from "./Ornament.jsx";
import { PageLink } from "./PageButton.jsx";
import PhotoCard, { AddressLink, CardRow, linkShape } from "./PhotoCard.jsx";
import RememberedCards from "./RememberedCards.jsx";
import WeddingPage from "./WeddingPage.jsx";

const styles = {
  thumbnail: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  lodging: {
    marginTop: "24px",
    textWrap: "balance",
  },
};

function PlaceCard({ place }) {
  const directions = place.address && mapsUrl(place.address);
  return (
    <PhotoCard
      title={place.title}
      titleComponent="h3"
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
      {place.app ? <AppListing app={place.app} /> : null}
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
    app: appShape,
  }).isRequired,
};

export default function WeddingThingsToDo() {
  const { content } = useOutletContext();
  const [params] = useSearchParams();
  const cityMap = useCityMap();
  const groups = groupEntries(content["things-to-do"]);
  const places = groups.flatMap(({ entries }) => entries);
  const mostStops = Math.max(...groups.map(({ entries }) => entries.length));
  return (
    <WeddingPage title="Things To Do">
      {places.length > 0 ? (
        <RememberedCards
          id="places"
          label="Places"
          items={places}
          groups={groups}
          start={linkedIndex(places, params.get("open"))}
          stopSize={64}
          renderStop={(place) => place.photo ? (
            <Box component="img" src={weddingPhotoUrl(place.photo)} alt="" sx={styles.thumbnail} />
          ) : (
            <Rose size={32} />
          )}
          renderLabel={(place) => (
            <Typography component="span" variant="body2" sx={stopLabel(mostStops)}>{place.title}</Typography>
          )}
          renderBetween={(selected, select, timesRepicked) => (
            <MapBox {...cityMap} short cards={places} selected={selected} timesRepicked={timesRepicked} onSelect={select} />
          )}
          renderCard={(place) => <PlaceCard place={place} />}
        />
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
      {listOf(content.hotels).length > 0 ? (
        <Typography sx={styles.lodging}>
          Still need a place to stay? <PageLink to="/ellie/hotels">See the areas we like</PageLink>
        </Typography>
      ) : null}
    </WeddingPage>
  );
}
