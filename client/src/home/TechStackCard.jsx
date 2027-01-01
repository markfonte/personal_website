import { useState } from "react";
import {
  Box,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemButton,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import reactLogo from "../static/logos/react_logo.svg";
import materialUILogo from "../static/logos/material_ui_logo.svg";
import reactRouterLogo from "../static/logos/react_router_logo.svg";
import nodeLogo from "../static/logos/nodejs_logo.svg";
import expressLogo from "../static/logos/express_logo.svg";
import sqliteLogo from "../static/logos/sqlite_logo.svg";
import nginxLogo from "../static/logos/nginx_logo.svg";
import ubuntuLogo from "../static/logos/ubuntu_logo.svg";
import digitalOceanLogo from "../static/logos/digital_ocean_logo.svg";
import viteLogo from "../static/logos/vite_logo.svg";
import githubLogo from "../static/logos/github_logo_dark.svg";
import trelloLogo from "../static/logos/trello_logo.svg";
import LikeButton from "../shared/LikeButton.jsx";
import LayerStack from "./LayerStack.jsx";
import { withVersion } from "./packageVersions.js";

const layers = [
  {
    name: "Interface",
    job: "what you see",
    tech: [
      { name: withVersion("React", "react"), logo: reactLogo },
      { name: withVersion("Material UI", "@mui/material"), logo: materialUILogo },
      { name: withVersion("React Router", "react-router"), logo: reactRouterLogo },
    ],
  },
  {
    name: "API",
    job: "counts the likes",
    tech: [
      { name: "Node.js", logo: nodeLogo },
      { name: withVersion("Express", "express"), logo: expressLogo },
    ],
  },
  {
    name: "Database",
    job: "remembers the likes",
    tech: [{ name: "SQLite", logo: sqliteLogo }],
  },
  {
    name: "Server",
    job: "where it all runs",
    tech: [
      { name: "Nginx", logo: nginxLogo },
      { name: "Ubuntu", logo: ubuntuLogo },
      { name: "DigitalOcean", logo: digitalOceanLogo },
    ],
  },
  {
    name: "Workflow",
    job: "how changes get here",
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
    "@container (min-width: 620px)": { gridTemplateColumns: "1fr 1fr" },
  },
  hint: {
    display: "block",
    textAlign: "center",
  },
  row: (theme) => ({
    display: "block",
    borderRadius: "8px",
    "&.Mui-selected, &.Mui-selected:hover": {
      backgroundColor: alpha(theme.palette.secondary.main, 0.16),
    },
  }),
};

export default function TechStackCard() {
  const [picked, setPicked] = useState(null);

  const pick = (i) => setPicked(picked === i ? null : i);

  return (
    <Card raised id="tech_stack_card" className="large-card">
      <CardHeader
        className="card-header"
        title="Tech Stack 🛠️"
        subheader="of this website"
        sx={{ marginTop: "16px" }}
      />
      <CardContent sx={styles.wrapper}>
        <Box sx={styles.content}>
          <Box>
            <LayerStack layers={layers} picked={picked} onPick={pick} />
            <Typography variant="caption" color="textSecondary" sx={styles.hint}>
              Drag to spin it. Pick a layer to open it up.
            </Typography>
          </Box>
          <List>
            {layers.map((layer, i) => (
              <ListItem key={layer.name} disablePadding>
                <ListItemButton
                  sx={styles.row}
                  selected={picked === i}
                  aria-pressed={picked === i}
                  onClick={() => pick(i)}
                >
                  <Typography component="span" sx={{ fontWeight: "bold" }}>
                    {layer.name}
                  </Typography>{" "}
                  <Typography component="span" variant="body2" color="textSecondary">
                    {layer.job}
                  </Typography>
                  <Typography variant="body2">
                    {layer.tech.map((tech) => tech.name).join(" · ")}
                  </Typography>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </CardContent>
      <hr />
      <CardActions sx={{ justifyContent: "flex-end" }}>
        <LikeButton likeType="card" likeName="tech_stack_card" />
      </CardActions>
    </Card>
  );
}
