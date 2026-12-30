import { Link, useLocation } from "react-router";
import { Box, Tab, Tabs } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { weddingPages } from "./pages.js";

const styles = {
  nav: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "12px",
    width: "100%",
  },
  tabs: {
    maxWidth: "100%",
  },
  tab: {
    minWidth: "auto",
    paddingLeft: "12px",
    paddingRight: "12px",
  },
};

export default function WeddingNav() {
  const theme = useTheme();
  const { pathname } = useLocation();
  // Nginx adds a slash to the end of an address opened directly.
  const current = weddingPages.findIndex((page) => page.path === pathname.replace(/\/$/, ""));
  const value = current === -1 ? false : current;

  return (
    <Box component="nav" sx={styles.nav}>
      <Tabs
        value={value}
        onChange={() => {}}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        indicatorColor="secondary"
        sx={styles.tabs}
      >
        {weddingPages.map((page) => (
          <Tab
            key={page.path}
            component={Link}
            to={page.path}
            label={page.name}
            sx={{
              ...styles.tab,
              "&.Mui-selected": {
                color: theme.palette.secondary.main,
                fontWeight: "bold",
              },
            }}
          />
        ))}
      </Tabs>
    </Box>
  );
}
