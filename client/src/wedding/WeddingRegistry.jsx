import { useEffect, useRef, useState } from "react";
import { Box, Button, Fade, Typography } from "@mui/material";
import { CardGiftcard } from "@mui/icons-material";
import TapVibration from "../shared/TapVibration.jsx";
import { weddingPhotoUrl } from "./api.js";
import { lastSeen, saveSeen } from "./seen.js";
import WeddingPage from "./WeddingPage.jsx";

// Kept on the server with the other wedding photos, out of the public repo.
const noGiftsPhoto = weddingPhotoUrl("no-gifts.webp");

const FADE_MS = 1500;
const BA_DUM_TSS = [40, 80, 80, 180, 250];

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  reveal: {
    fontWeight: 500,
    // Focus only moves here so screen readers announce the reveal.
    outline: "none",
  },
  photo: {
    width: "280px",
    maxWidth: "100%",
    height: "auto",
    borderRadius: "6px",
  },
};

export default function WeddingRegistry() {
  // The joke only works once, so a guest who comes back goes straight to the message.
  const [seen] = useState(() => Boolean(lastSeen("registry")));
  const [revealed, setRevealed] = useState(seen);
  const revealRef = useRef(null);

  useEffect(() => {
    if (revealed) {
      revealRef.current?.focus();
    }
  }, [revealed]);

  const reveal = () => {
    setRevealed(true);
    saveSeen("registry", "revealed");
  };

  return (
    <WeddingPage title="Registry">
      <Box sx={styles.page}>
        {revealed ? (
          <>
            {seen ? null : (
              <Fade in timeout={FADE_MS}>
                <Typography ref={revealRef} tabIndex={-1} variant="h2" component="h3" color="secondary" sx={styles.reveal}>
                  Just kidding!
                </Typography>
              </Fade>
            )}
            <Typography variant="body1">
              There&#39;s no registry. Your presence is the best present we could ask for.
            </Typography>
            <Fade in appear={!seen} timeout={FADE_MS} style={{ transitionDelay: "3s" }}>
              <Box sx={styles.page}>
                <Typography variant="body1">
                  <em>Seriously... no gifts.</em>
                </Typography>
                <Box
                  component="img"
                  src={noGiftsPhoto}
                  alt="Edna Mode from The Incredibles saying &quot;No gifts!&quot;"
                  width={560}
                  height={560}
                  sx={styles.photo}
                />
              </Box>
            </Fade>
          </>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            startIcon={<CardGiftcard />}
            onClick={reveal}
          >
            View our registry
            <TapVibration pattern={BA_DUM_TSS} />
          </Button>
        )}
      </Box>
    </WeddingPage>
  );
}
