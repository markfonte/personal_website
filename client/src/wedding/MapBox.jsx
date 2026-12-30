import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Box, CircularProgress } from "@mui/material";
import { ApartmentOutlined, CottageOutlined } from "@mui/icons-material";
import { weddingLoad } from "./api.js";
import { readCity } from "./cityMap.js";
import { listOf } from "./groups.js";

export const stayIcons = { house: CottageOutlined, hotel: ApartmentOutlined };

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
  short: {
    height: { xs: "340px", md: "420px" },
  },
  loading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
};

// Loads the map's data and code. It's null once there's no map to show, so pages need to work without it.
export function useCityMap() {
  const [loaded, setLoaded] = useState();
  const onFail = useCallback(() => setLoaded(null), []);
  useEffect(() => {
    const abortController = new window.AbortController();
    Promise.all([weddingLoad("map", abortController.signal), import("./WeddingMap.jsx")])
      .then(([data, module]) => setLoaded({ city: readCity(data), WeddingMap: module.default }))
      .catch((err) => err.name === "AbortError" || onFail());
    return () => abortController.abort();
  }, [onFail]);
  return { loaded, onFail };
}

// The map for a page's cards, which are areas to stay in or things to do. It moves to the open card's place.
export default function MapBox({ loaded, short = false, ...map }) {
  const { content } = useOutletContext();
  const { city, WeddingMap } = loaded ?? {};
  const favorites = useMemo(() => listOf(content["things-to-do"]).filter(({ place }) => place), [content]);
  return loaded === null ? null : (
    <Box sx={[styles.map, short && styles.short]}>
      {loaded ? (
        <WeddingMap
          city={city}
          stays={listOf(content.hotels)}
          events={listOf(content.schedule)}
          favorites={favorites}
          {...map}
        />
      ) : (
        <Box sx={styles.loading}><CircularProgress color="secondary" /></Box>
      )}
    </Box>
  );
}

MapBox.propTypes = {
  loaded: PropTypes.shape({ city: PropTypes.object.isRequired, WeddingMap: PropTypes.elementType.isRequired }),
  // Leaves room for the photo below it on phones.
  short: PropTypes.bool,
  cards: PropTypes.array.isRequired,
  selected: PropTypes.number.isRequired,
  timesRepicked: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  onFail: PropTypes.func.isRequired,
};
