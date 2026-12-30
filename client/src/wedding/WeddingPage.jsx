import { useEffect } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Box, Card, CardContent, CardHeader, CardMedia } from "@mui/material";
import { coverPhoto } from "./coverPhoto.js";
import Ornament from "./Ornament.jsx";
import { privateEvents } from "./schedule.js";

const titleSlotProps = { title: { component: "h2" } };

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    minHeight: "50vh",
  },
  card: {
    width: "100%",
  },
  section: {
    paddingTop: "16px",
    // Lets song suggestions run past the end of the card.
    overflow: "visible",
  },
  cover: {
    width: "100%",
    maxHeight: "360px",
    objectFit: "cover",
  },
  coverTitle: {
    textAlign: "center",
    paddingTop: "24px",
    paddingBottom: "8px",
  },
};

export function usePageTitle(page) {
  useEffect(() => {
    document.title = page ? `${page} | Ellie & Mark` : "Ellie & Mark";
  }, [page]);
}

export function PageCard({ sx, children }) {
  return (
    <Box component="main" sx={styles.page}>
      <Card raised className="large-card" sx={[styles.card, sx]}>{children}</Card>
    </Box>
  );
}

PageCard.propTypes = {
  sx: PropTypes.object,
  children: PropTypes.node.isRequired,
};

// The top of a card, with the cover photo unless there's something else to show.
export function Cover({ title, subheader, family = false, children }) {
  return (
    <>
      {children || <CardMedia component="img" image={coverPhoto.src} alt={coverPhoto.alt} sx={styles.cover} />}
      <CardHeader title={title} subheader={subheader} slotProps={titleSlotProps} sx={styles.coverTitle} />
      <Ornament family={family} />
    </>
  );
}

Cover.propTypes = {
  title: PropTypes.string.isRequired,
  subheader: PropTypes.string,
  family: PropTypes.bool,
  children: PropTypes.node,
};

export default function WeddingPage({ title, children }) {
  // The admin page has no guest content.
  const family = privateEvents(useOutletContext()?.content).length > 0;
  usePageTitle(title);
  return (
    <PageCard sx={styles.section}>
      <CardHeader className="card-header" title={title} slotProps={titleSlotProps} />
      <Ornament family={family} />
      <CardContent>{children}</CardContent>
    </PageCard>
  );
}

WeddingPage.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
