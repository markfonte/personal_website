import PropTypes from "prop-types";
import { Link, useLocation } from "react-router";
import { Box, Tab, Tabs } from "@mui/material";

// Phones show every tab in two rows of four, so nobody has to scroll to find a page.
const oneRow = "@media (min-width: 45em)";

const styles = {
  nav: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "12px",
    width: "100%",
  },
  tabs: {
    width: "100%",
    maxWidth: "480px",
    [oneRow]: { width: "auto", maxWidth: "100%" },
  },
  list: {
    display: "grid",
    gridTemplateColumns: "repeat(4, auto)",
    [oneRow]: { display: "flex" },
  },
  // The sliding line only knows about one row, so on phones the open tab draws its own.
  indicator: {
    display: "none",
    [oneRow]: { display: "block" },
  },
  tab: {
    minWidth: "auto",
    paddingLeft: 0,
    paddingRight: 0,
    "&.Mui-selected": {
      fontWeight: "bold",
      boxShadow: "inset 0 -2px currentColor",
    },
    [oneRow]: {
      paddingLeft: "12px",
      paddingRight: "12px",
      "&.Mui-selected": { boxShadow: "none" },
    },
  },
};

export default function WeddingNav({ pages }) {
  const { pathname } = useLocation();
  // Nginx adds a slash to the end of an address opened directly.
  const current = pages.findIndex((page) => page.path === pathname.replace(/\/$/, ""));
  const value = current === -1 ? false : current;

  return (
    <Box component="nav" sx={styles.nav}>
      <Tabs
        value={value}
        onChange={() => {}}
        textColor="secondary"
        indicatorColor="secondary"
        slotProps={{ list: { sx: styles.list }, indicator: { sx: styles.indicator } }}
        sx={styles.tabs}
      >
        {pages.map((page) => (
          <Tab key={page.path} component={Link} to={page.path} label={page.name} sx={styles.tab} />
        ))}
      </Tabs>
    </Box>
  );
}

WeddingNav.propTypes = {
  pages: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,
    path: PropTypes.string.isRequired,
  })).isRequired,
};
