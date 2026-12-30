import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import appStoreBadge from "../static/logos/app_store_badge.svg";
import googlePlayBadge from "../static/logos/google_play_badge.webp";
import { weddingPhotoUrl } from "./api.js";

const styles = {
  // Reaches past the text around it, so both badges fit side by side on a phone.
  banner: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginX: "-8px",
    padding: "12px",
    borderRadius: "12px",
    backgroundColor: ({ palette }) => alpha(palette.secondary.main, 0.08),
  },
  app: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  icon: {
    width: "56px",
    height: "56px",
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
  },
  title: {
    fontWeight: 500,
    lineHeight: 1.3,
  },
  // Apple and Google ask for this much space around their badges, and for the artwork to stay as it is.
  badges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    "& img": { display: "block", height: "40px" },
  },
};

export default function AppListing({ app: { title, subtitle, photo, appStore, googlePlay } }) {
  return (
    <Box sx={styles.banner}>
      <Box sx={styles.app}>
        <Box component="img" src={weddingPhotoUrl(photo)} alt="" sx={styles.icon} />
        <div>
          <Typography sx={styles.title}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
        </div>
      </Box>
      <Box sx={styles.badges}>
        <a href={appStore}><img src={appStoreBadge} alt="Download on the App Store" /></a>
        <a href={googlePlay}><img src={googlePlayBadge} alt="Get it on Google Play" /></a>
      </Box>
    </Box>
  );
}

export const appShape = PropTypes.shape({
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  photo: PropTypes.string.isRequired,
  appStore: PropTypes.string.isRequired,
  googlePlay: PropTypes.string.isRequired,
});

AppListing.propTypes = {
  app: appShape.isRequired,
};
