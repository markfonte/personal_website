import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Collapse, Link, Typography } from "@mui/material";

const PRIVACY_URL = "https://www.spotify.com/legal/privacy-policy/";

const styles = {
  terms: {
    borderTop: 1,
    borderColor: "divider",
    padding: "8px 16px",
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    paddingTop: "8px",
  },
};

// Spotify's developer terms require each of these points, so check them before cutting any.
export default function SongTerms({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <Typography
      variant="caption"
      component="div"
      color="text.secondary"
      sx={styles.terms}
      // Keeps focus in the search box, so the suggestions stay open.
      onMouseDown={(event) => event.preventDefault()}
    >
      <Box sx={styles.row}>
        {children}
        <Link
          component="button"
          type="button"
          variant="caption"
          color="inherit"
          underline="hover"
          aria-expanded={open}
          aria-controls="song-terms"
          onClick={() => setOpen(!open)}
        >
          Terms &amp; privacy
        </Link>
      </Box>
      <Collapse in={open} id="song-terms">
        <Box sx={styles.details}>
          <div>
            <strong>Terms.</strong> By using this song search, you agree to these terms. Ellie and Mark run it
            and are responsible for it. Spotify supplies the songs and the player, but neither Spotify nor any
            other company is responsible for this site or liable for it. Everything here comes as is. Neither we
            nor Spotify make any warranties, including implied ones of merchantability, fitness for a particular
            purpose and non-infringement. Don&#39;t modify, make derivative works from, decompile, disassemble or
            reverse engineer Spotify&#39;s platform, service or content. Spotify is a third-party beneficiary of
            these terms and can enforce them. The player is for people 13 and older.
          </div>
          <div>
            <strong>Privacy.</strong> These notes cover how the song search uses your information. What you type
            goes through our server to Spotify, without your name. Songs you pick are saved with your RSVP. Ellie
            and Mark can see them, and so can anyone who opens your RSVP on this site. Our server looks them up on
            Spotify to show them, also without your name. Our server&#39;s logs include your internet address.
            Album covers and the player load from Spotify, so Spotify sees your internet address too.
          </div>
          <div>
            <strong>Cookies.</strong> This site uses cookies to keep you logged in and remember dark mode. If you
            press play, Spotify and its partners may set their own cookies to gather information about your
            browsing, as{" "}
            <Link color="inherit" href={PRIVACY_URL} target="_blank" rel="noopener">
              Spotify&#39;s privacy policy
            </Link>{" "}
            explains. You can block or delete cookies in your browser&#39;s settings.
          </div>
          <div>
            Questions about your information?{" "}
            <Link color="inherit" href="/contact" target="_blank">
              Contact Mark
            </Link>
            .
          </div>
        </Box>
      </Collapse>
    </Typography>
  );
}

SongTerms.propTypes = {
  children: PropTypes.node,
};
