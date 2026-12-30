import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link as RouterLink, useOutletContext } from "react-router";
import { Box, Button, ButtonBase, Chip, CircularProgress, Typography } from "@mui/material";
import {
  ApartmentOutlined,
  ChevronRight,
  CottageOutlined,
  EventOutlined,
  ExploreOutlined,
  FavoriteBorder,
  FlightOutlined,
  HotelOutlined,
  InfoOutlined,
} from "@mui/icons-material";
import { weddingLoad } from "./api.js";
import { nearby, readCity } from "./cityMap.js";
import { toTop } from "./PageButton.jsx";
import { CardRow, linkShape } from "./PhotoCard.jsx";
import { StopText } from "./Stops.jsx";
import SwipeCards from "./SwipeCards.jsx";
import { WeddingPage } from "./Wedding.jsx";

const stayIcons = { house: CottageOutlined, hotel: ApartmentOutlined };

const styles = {
  map: {
    position: "relative",
    height: { xs: "440px", md: "460px" },
    marginBottom: "12px",
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    overflow: "hidden",
  },
  loading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  card: {
    display: "grid",
    gridTemplateAreas: { xs: '"title" "about" "buttons" "more"', md: '"title buttons" "about more"' },
    gridTemplateColumns: { md: "1fr 1fr" },
    gridTemplateRows: { md: "auto 1fr" },
    gap: "16px 32px",
    padding: { xs: "16px", sm: "24px" },
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    textAlign: "left",
  },
  overview: {
    gridTemplateAreas: { xs: '"title" "about" "more"', md: '"title more" "about more"' },
  },
  heading: {
    gridArea: "title",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "6px 12px",
  },
  title: {
    fontSize: "1.8rem",
    lineHeight: 1.2,
  },
  about: {
    gridArea: "about",
  },
  more: {
    gridArea: "more",
  },
  rows: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "6px",
  },
  buttons: {
    gridArea: "buttons",
    display: "flex",
    gap: "8px",
    "& > *": { flex: 1, minHeight: "44px", textAlign: "center" },
  },
  choice: {
    display: "flex",
    justifyContent: "flex-start",
    gap: "12px",
    width: "100%",
    padding: "8px 0",
    font: "inherit",
    textAlign: "left",
    "& + &": { borderTop: 1, borderColor: "divider" },
    "& > svg:first-of-type": { color: "secondary.main" },
    "& > svg:last-of-type": { marginLeft: "auto", color: "text.secondary" },
    "@media (hover: hover)": { "&:hover": { color: "secondary.main" } },
    "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "2px" },
  },
};

const iconOf = (stay) => stayIcons[stay.icon] ?? ExploreOutlined;

const stayShape = PropTypes.shape({
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.string,
  area: PropTypes.string,
  badge: PropTypes.string,
  bestFor: PropTypes.string,
  details: PropTypes.string,
  airportMinutes: PropTypes.number,
  links: PropTypes.arrayOf(linkShape),
  picks: PropTypes.arrayOf(linkShape),
});

function StayChoice({ stay, onSelect }) {
  const Icon = iconOf(stay);
  return (
    <ButtonBase disableRipple onClick={onSelect} sx={styles.choice}>
      <Icon />
      <span>
        <Typography component="span" sx={{ display: "block" }}>{stay.bestFor}</Typography>
        <Typography component="span" variant="body2" color="text.secondary">{stay.title} · {stay.subtitle}</Typography>
      </span>
      <ChevronRight />
    </ButtonBase>
  );
}

StayChoice.propTypes = {
  stay: stayShape.isRequired,
  onSelect: PropTypes.func.isRequired,
};

function LinkChips({ Icon, title, links }) {
  return (
    <CardRow Icon={Icon}>
      <Typography>{title}</Typography>
      <Box sx={styles.chips}>
        {links.map(({ label, to, url }) => (
          <Chip
            key={label}
            clickable
            variant="outlined"
            color="secondary"
            label={label}
            {...(to ? { component: RouterLink, to, onClick: toTop } : { component: "a", href: url })}
          />
        ))}
      </Box>
    </CardRow>
  );
}

LinkChips.propTypes = {
  Icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  // Each goes to a page on this site or to another website.
  links: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    to: PropTypes.string,
    url: PropTypes.string,
  })).isRequired,
};

function StayCard({ stay, choices, events, hasFavorites, onSelect }) {
  const favorites = hasFavorites ? (
    <CardRow Icon={FavoriteBorder} link={{ label: "See them all", url: "/ellie/things-to-do" }}>
      {`The hearts are our favorite spots${stay.area ? " nearby" : ""}.`}
    </CardRow>
  ) : null;
  return (
    <Box sx={[styles.card, choices.length > 0 && styles.overview]}>
      <Box sx={styles.heading}>
        <Typography variant="h4" component="h3" sx={styles.title}>{stay.title}</Typography>
        {stay.badge ? <Chip size="small" color="secondary" label={stay.badge} /> : null}
      </Box>
      <Box sx={[styles.about, styles.rows]}>
        {stay.details ? <CardRow Icon={InfoOutlined}>{stay.details}</CardRow> : null}
        {stay.airportMinutes ? (
          <CardRow Icon={FlightOutlined}>{`About ${stay.airportMinutes} minutes from the airport.`}</CardRow>
        ) : null}
        {stay.area ? null : favorites}
      </Box>
      {stay.links ? (
        <Box sx={styles.buttons}>
          {stay.links.map((link, index) => (
            <Button key={link.url} variant={index ? "outlined" : "contained"} color="secondary" href={link.url}>
              {link.label}
            </Button>
          ))}
        </Box>
      ) : null}
      {choices.length > 0 ? (
        <Box sx={styles.more}>
          {choices.map((choice) => <StayChoice key={choice.title} stay={choice} onSelect={() => onSelect(choice)} />)}
        </Box>
      ) : (
        <Box sx={[styles.more, styles.rows]}>
          {stay.picks ? <LinkChips Icon={HotelOutlined} title="A few to look at" links={stay.picks} /> : null}
          {events.length > 0 ? (
            <LinkChips
              Icon={EventOutlined}
              title="Closest events"
              links={events.map((event) => ({ label: event.title, to: `/ellie/schedule?open=${event.id}` }))}
            />
          ) : null}
          {stay.area ? favorites : null}
        </Box>
      )}
    </Box>
  );
}

StayCard.propTypes = {
  stay: stayShape.isRequired,
  choices: PropTypes.arrayOf(stayShape).isRequired,
  events: PropTypes.arrayOf(PropTypes.shape({ title: PropTypes.string.isRequired, id: PropTypes.string })).isRequired,
  hasFavorites: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
};

const listOf = (entries) => (Array.isArray(entries) ? entries : []);

export default function WeddingLodging() {
  const { content } = useOutletContext();
  // Null once there's no map to show. The cards work without it.
  const [loaded, setLoaded] = useState();
  const { city, LodgingMap } = loaded ?? {};
  const stays = listOf(content.hotels);
  const events = listOf(content.schedule);
  const favorites = useMemo(() => listOf(content["things-to-do"]).filter(({ place }) => place), [content]);
  const noMap = useCallback(() => setLoaded(null), []);

  useEffect(() => {
    const abortController = new window.AbortController();
    Promise.all([weddingLoad("map", abortController.signal), import("./LodgingMap.jsx")])
      .then(([data, module]) => setLoaded({ city: readCity(data), LodgingMap: module.default }))
      .catch((err) => err.name === "AbortError" || noMap());
    return () => abortController.abort();
  }, [noMap]);

  return (
    <WeddingPage title="Lodging">
      {stays.length > 0 ? (
        <SwipeCards
          id="lodging"
          label="Areas to stay in"
          items={stays}
          renderStop={(stay) => {
            const Icon = iconOf(stay);
            return <Icon fontSize="inherit" />;
          }}
          renderLabel={(stay) => <StopText top={stay.subtitle} title={stay.title} count={stays.length} />}
          renderBetween={(selected, select, timesRepicked) => (loaded === null ? null : (
            <Box sx={styles.map}>
              {loaded ? (
                <LodgingMap
                  city={city}
                  stays={stays}
                  stayIcons={stayIcons}
                  events={events}
                  favorites={favorites}
                  selected={selected}
                  timesRepicked={timesRepicked}
                  onSelect={select}
                  onFail={noMap}
                />
              ) : (
                <Box sx={styles.loading}><CircularProgress color="secondary" /></Box>
              )}
            </Box>
          ))}
          renderCard={(stay, select) => (
            <StayCard
              stay={stay}
              choices={stay.area ? [] : stays.filter((entry) => entry.bestFor)}
              events={nearby(city, stay.area, events)}
              hasFavorites={stay.area ? nearby(city, stay.area, favorites).length > 0 : Boolean(city) && favorites.length > 0}
              onSelect={(entry) => select(stays.indexOf(entry))}
            />
          )}
        />
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}
