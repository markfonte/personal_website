import { useEffect, useRef, useState } from "react";
import { Box, Button, Typography, Zoom } from "@mui/material";
import { CardGiftcard } from "@mui/icons-material";
import { WeddingPage } from "./Wedding.jsx";
import { weddingPhotoUrl } from "./api.js";

// Kept on the server with the other wedding photos, out of the public repo.
const noGiftsPhoto = weddingPhotoUrl("no-gifts.webp");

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
  const [revealed, setRevealed] = useState(false);
  const revealRef = useRef(null);

  useEffect(() => {
    if (revealed) {
      revealRef.current.focus();
    }
  }, [revealed]);

  return (
    <WeddingPage title="Registry">
      <Box sx={styles.page}>
        {revealed ? (
          <>
            <Zoom in>
              <Typography ref={revealRef} tabIndex={-1} variant="h2" component="h3" color="secondary" sx={styles.reveal}>
                Just kidding!
              </Typography>
            </Zoom>
            <Typography variant="body1">
              There&#39;s no registry. Your presence is the best present we could ask for!
            </Typography>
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
          </>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            startIcon={<CardGiftcard />}
            onClick={() => setRevealed(true)}
          >
            View our registry
          </Button>
        )}
      </Box>
    </WeddingPage>
  );
}
