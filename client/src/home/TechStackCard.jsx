import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Collapse,
  List,
  ListItem,
  ListItemButton,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import reactLogo from "../static/logos/react_logo.svg";
import materialUILogo from "../static/logos/material_ui_logo.svg";
import reactRouterLogo from "../static/logos/react_router_logo.svg";
import threeLogo from "../static/logos/threejs_logo.svg";
import nodeLogo from "../static/logos/nodejs_logo.svg";
import expressLogo from "../static/logos/express_logo.svg";
import sqliteLogo from "../static/logos/sqlite_logo.svg";
import nginxLogo from "../static/logos/nginx_logo.svg";
import ubuntuLogo from "../static/logos/ubuntu_logo.svg";
import digitalOceanLogo from "../static/logos/digital_ocean_logo.svg";
import viteLogo from "../static/logos/vite_logo.svg";
import githubLogo from "../static/logos/github_logo_dark.svg";
import trelloLogo from "../static/logos/trello_logo.svg";
import TapVibration from "../shared/TapVibration.jsx";
import { smoothScrollTo } from "../shared/util/scroll.js";
import LayerStack from "./LayerStack.jsx";
import { TechStackArt } from "./cardArt.jsx";
import { withVersion } from "./packageVersions.js";

const layers = [
  {
    name: "Interface",
    tech: [
      { name: withVersion("React", "react"), logo: reactLogo },
      { name: withVersion("Material UI", "@mui/material"), logo: materialUILogo },
      { name: withVersion("React Router", "react-router"), logo: reactRouterLogo },
      { name: "Three.js", logo: threeLogo },
    ],
  },
  {
    name: "API",
    tech: [
      { name: "Node.js", logo: nodeLogo },
      { name: withVersion("Express", "express"), logo: expressLogo },
    ],
  },
  {
    name: "Database",
    tech: [{ name: "SQLite", logo: sqliteLogo }],
  },
  {
    name: "Server",
    tech: [
      { name: "Nginx", logo: nginxLogo },
      { name: "Ubuntu", logo: ubuntuLogo },
      { name: "DigitalOcean", logo: digitalOceanLogo },
    ],
  },
  {
    name: "Workflow",
    tech: [
      { name: withVersion("Vite", "vite"), logo: viteLogo },
      { name: "GitHub", logo: githubLogo },
      { name: "Trello", logo: trelloLogo },
    ],
  },
];

const styles = {
  wrapper: {
    containerType: "inline-size",
    padding: "0 12px 16px",
  },
  content: {
    display: "grid",
    alignItems: "center",
    // Where Recent News gets its second column too, so the two sides of the Home page end close together.
    "@container (min-width: 596px)": {
      gridTemplateColumns: "1fr 1fr",
      // Room for an open layer, so the names stay put when one opens.
      "& > ul": { minHeight: "340px" },
    },
  },
  hint: {
    display: "block",
    textAlign: "center",
  },
  layer: {
    display: "block",
    borderRadius: "8px",
    transition: "background-color 0.3s",
  },
  picked: (theme) => ({
    backgroundColor: alpha(theme.palette.secondary.main, 0.16),
  }),
  button: {
    minHeight: "48px",
    borderRadius: "8px",
  },
  arrow: {
    transition: "rotate 0.3s",
    "[aria-expanded=true] > &": { rotate: "180deg" },
  },
  details: {
    scrollMarginBottom: "16px",
  },
  tools: {
    display: "grid",
    // Wide enough for the longest name.
    gridTemplateColumns: "repeat(auto-fit, minmax(133px, 1fr))",
    gap: "8px 4px",
    margin: 0,
    padding: "4px 8px 16px 16px",
    listStyle: "none",
  },
  tool: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  // White like in the stack, so the dark logos also show in dark mode.
  logo: {
    width: "28px",
    height: "28px",
    padding: "5px",
    borderRadius: "8px",
    backgroundColor: "#fff",
    boxShadow: 1,
  },
};

export default function TechStackCard() {
  const [picked, setPicked] = useState(null);

  const pick = (i) => setPicked(picked === i ? null : i);

  // A layer picked in the stack can open below a phone's screen.
  const showDetails = (element) => smoothScrollTo(element, "nearest");

  return (
    <Card raised id="tech_stack_card" className="large-card">
      <CardHeader
        className="card-header"
        title={<>Tech Stack <TechStackArt /></>}
        subheader="of this website"
        sx={{ marginTop: "16px" }}
      />
      <CardContent sx={styles.wrapper}>
        <Box sx={styles.content}>
          <Box>
            <LayerStack layers={layers} picked={picked} onPick={pick} />
            <Typography variant="caption" color="textSecondary" sx={styles.hint}>
              Drag to spin. Select a layer for details.
            </Typography>
          </Box>
          <List>
            {layers.map((layer, i) => (
              <ListItem key={layer.name} disablePadding sx={[styles.layer, picked === i && styles.picked]}>
                <ListItemButton sx={styles.button} aria-expanded={picked === i} onClick={() => pick(i)}>
                  <Typography sx={{ flex: 1, fontWeight: "bold" }}>{layer.name}</Typography>
                  <ExpandMoreIcon sx={styles.arrow} />
                  <TapVibration />
                </ListItemButton>
                <Collapse in={picked === i} sx={styles.details} onEntered={showDetails}>
                  <Box component="ul" sx={styles.tools}>
                    {layer.tech.map(({ name, logo }) => (
                      <Typography key={name} component="li" variant="body2" sx={styles.tool}>
                        <Box component="img" src={logo} alt="" sx={styles.logo} />
                        {name}
                      </Typography>
                    ))}
                  </Box>
                </Collapse>
              </ListItem>
            ))}
          </List>
        </Box>
      </CardContent>
    </Card>
  );
}
