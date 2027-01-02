import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Collapse, Link, Typography } from "@mui/material";

const styles = {
  root: {
    borderTop: 1,
    borderColor: "divider",
    padding: "8px 16px",
    textAlign: "left",
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },
  link: {
    flexShrink: 0,
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    paddingTop: "8px",
  },
};

// Spotify's developer terms require each point here and in PrivacyNotes, so check them before cutting any.
export default function SpotifyTerms({ owner, privacy, children }) {
  const [open, setOpen] = useState(false);
  return (
    <Typography variant="caption" component="div" color="textSecondary" sx={styles.root}>
      <Box sx={styles.row}>
        {children}
        <Link
          component="button"
          type="button"
          variant="caption"
          color="inherit"
          underline="hover"
          aria-expanded={open}
          aria-controls="spotify-terms"
          sx={styles.link}
          onClick={() => setOpen(!open)}
        >
          Terms &amp; privacy
        </Link>
      </Box>
      <Collapse in={open} id="spotify-terms">
        <Box sx={styles.details}>
          <div>
            <strong>Terms.</strong> {owner} Spotify supplies the songs and the player, but neither Spotify nor any
            other company is responsible for this site or liable for it. Everything here comes as is. Neither this
            site nor Spotify makes any warranties, including implied ones of merchantability, fitness for a particular
            purpose and non-infringement. Don&#39;t modify, make derivative works from, decompile, disassemble or
            reverse engineer Spotify&#39;s platform, service or content. Spotify is a third-party beneficiary of
            these terms and can enforce them. The player is for people 13 and older.
          </div>
          {privacy}
        </Box>
      </Collapse>
    </Typography>
  );
}

SpotifyTerms.propTypes = {
  owner: PropTypes.string.isRequired,
  privacy: PropTypes.node.isRequired,
  children: PropTypes.node,
};
