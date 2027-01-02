import PropTypes from "prop-types";
import { Chip, alpha, colors } from "@mui/material";
import {
  Favorite,
  FitnessCenter,
  LocalDrink,
  LocalFlorist,
  Spa,
  Storefront,
  ThumbUp,
  Yard,
} from "@mui/icons-material";
import { CrownIcon, RingsIcon } from "./icons.jsx";
import { badgeFor } from "./roseRanks.js";

const icons = {
  bud: Spa,
  heart: Favorite,
  flower: LocalFlorist,
  shop: Storefront,
  thumb: ThumbUp,
  garden: Yard,
  crown: CrownIcon,
  weights: FitnessCenter,
  water: LocalDrink,
  rings: RingsIcon,
};

// The highest ranks are filled in, so they stand out from the rest.
function look({ color, solid }) {
  const hue = colors[color];
  return ({ palette }) => {
    const light = palette.mode === "light";
    const strong = light ? hue[900] : hue[200];
    return {
      color: solid ? palette.background.paper : strong,
      backgroundColor: solid ? strong : alpha(strong, light ? 0.1 : 0.18),
      "& .MuiChip-icon": { color: "inherit" },
    };
  };
}

// The rank earned for a number of roses.
export default function RoseBadge({ roses }) {
  const badge = badgeFor(roses);
  const Icon = icons[badge.icon];
  return (
    <Chip
      component="span"
      size="small"
      icon={<Icon />}
      label={badge.name}
      // Chips always listen for clicks, and iPhones drop the click of a tap that makes something clickable appear.
      slotProps={{ root: { onClick: undefined } }}
      sx={look(badge)}
    />
  );
}

RoseBadge.propTypes = {
  roses: PropTypes.number.isRequired,
};
