import { useEffect, useId, useState } from "react";
import { Link } from "react-router";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fade,
  Paper,
  Popover,
  Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import CornerButton from "../shared/CornerButton.jsx";
import markPicture from "../static/photos/mark_circle.webp";
import { RingsIcon } from "./icons.jsx";
import { lastSeen, saveSeen } from "./seen.js";

// Kept in this browser tab during a guest's first trip to the main site, which then shows them the way back.
const FIRST_TRIP = "wedding-first-trip";

const glow = keyframes`
  from { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.8); }
  to { box-shadow: 0 0 0 20px rgba(255, 255, 255, 0); }
`;

const styles = {
  mark: {
    width: "32px",
    height: "32px",
    padding: "2px",
  },
  question: {
    textWrap: "balance",
  },
  // Only as large as the button, so it lies exactly over the one on the page.
  lit: {
    overflow: "visible",
    background: "none",
    "&::before": {
      content: '""',
      position: "absolute",
      inset: "4px",
      borderRadius: "999px",
      animation: `${glow} 1.5s ease-out 3`,
      "@media (prefers-reduced-motion: reduce)": { animation: "none" },
    },
  },
  bubble: {
    position: "absolute",
    top: "calc(100% + 12px)",
    left: "-66px",
    width: "max-content",
    maxWidth: "min(280px, 100vw - 32px)",
    padding: "16px 16px 8px",
    // Points at the button.
    "&::before": {
      content: '""',
      position: "absolute",
      top: "-6px",
      left: "83px",
      width: "12px",
      height: "12px",
      background: "inherit",
      transform: "rotate(45deg)",
    },
  },
  gotIt: {
    display: "block",
    marginLeft: "auto",
  },
};

// On the wedding pages. Asks first, until the guest knows the way back.
export function MainSiteButton() {
  const [asking, setAsking] = useState(false);
  const close = () => setAsking(false);

  const askFirst = (event) => {
    if (!lastSeen("way-back")) {
      event.preventDefault();
      setAsking(true);
    }
  };

  const leave = () => {
    sessionStorage.setItem(FIRST_TRIP, "yes");
    // The browser's Back button can bring this page back just as it was left.
    close();
  };

  return (
    <>
      <CornerButton component="a" href="/" tooltip="Mark's website" color="primary.main" onClick={askFirst}>
        <Box component="img" src={markPicture} alt="" sx={styles.mark} />
      </CornerButton>
      <Dialog open={asking} onClose={close}>
        <DialogTitle>Go to Mark&#39;s website?</DialogTitle>
        <DialogContent sx={styles.question}>
          You&#39;ll leave the wedding website, but stay logged in. You can come back anytime.
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Stay here</Button>
          <Button href="/" onClick={leave}>Go</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function RingsButton(props) {
  // A full page load, so Google Analytics stays with the main site.
  return (
    <CornerButton component={Link} to="/ellie" reloadDocument tooltip="Wedding website" color="primary.main" {...props}>
      <RingsIcon />
    </CornerButton>
  );
}

// On the main site, for guests who are logged in to the wedding pages.
export function WeddingSiteButton() {
  const [button, setButton] = useState(null);
  const [firstTrip, setFirstTrip] = useState(() => sessionStorage.getItem(FIRST_TRIP) === "yes");
  const textId = useId();
  const close = () => setFirstTrip(false);

  useEffect(() => {
    if (firstTrip) {
      sessionStorage.removeItem(FIRST_TRIP);
      saveSeen("way-back", "shown");
    }
  }, [firstTrip]);

  return (
    <>
      <RingsButton ref={setButton} />
      <Popover
        open={firstTrip && button !== null}
        anchorEl={button}
        onClose={close}
        marginThreshold={0}
        elevation={0}
        slots={{ transition: Fade }}
        slotProps={{
          backdrop: { invisible: false },
          paper: { role: "dialog", "aria-labelledby": textId, sx: styles.lit },
        }}
      >
        <RingsButton tooltip="" aria-label="Wedding website" />
        <Paper elevation={8} sx={styles.bubble}>
          <Typography id={textId}>Tap here to go back to the wedding website</Typography>
          <Button onClick={close} sx={styles.gotIt}>Got it</Button>
        </Paper>
      </Popover>
    </>
  );
}
