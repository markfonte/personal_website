import { useState } from "react";
import { Box, Card, CardHeader, Typography } from "@mui/material";
import { WorkArt } from "../home/cardArt.jsx";
import SwipeCards from "../shared/SwipeCards.jsx";
import Job from "./Job.jsx";
import { jobs } from "./jobs.js";

const styles = {
  card: {
    // The stops and the jobs fit themselves to its width.
    containerType: "inline-size",
  },
  jobs: {
    padding: "16px",
    // On phones the next job's edge runs off the side of the card. The last job keeps its margin.
    "& > :last-child": { marginRight: { xs: "-16px", sm: 0 } },
    "& [role=tabpanel]:last-child": { marginRight: { xs: "8px", sm: 0 } },
    // Keeps a swipe from leaving a story partway through. Hiding the overflow would cut Safari's own scrolls short.
    "& :has(> [role=tabpanel]:not([inert]) [aria-expanded=true])": { touchAction: "pan-y pinch-zoom" },
  },
  logo: {
    boxSizing: "border-box",
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  label: {
    fontSize: "clamp(9.5px, 3.35cqi, 0.9rem)",
    lineHeight: 1.25,
  },
  // Phones leave them out, because some of the names need two lines. The open job has its dates.
  years: {
    display: "none",
    "@container (min-width: 560px)": { display: "block" },
    color: "text.secondary",
    fontSize: "0.9em",
    whiteSpace: "nowrap",
  },
};

export default function WorkCard() {
  const [open, setOpen] = useState(null);
  return (
    <Card raised id="work_card" className="large-card" sx={styles.card}>
      <CardHeader className="card-header" title={<>Experience <WorkArt /></>} sx={{ marginTop: "16px" }} />
      <Box sx={styles.jobs}>
        <SwipeCards
          id="jobs"
          label="Experience"
          items={jobs}
          stopSize="min(52px, 16.6cqi - 14px)"
          line
          fill={false}
          // An open story would stretch the other jobs to its height.
          level={!open}
          // White in dark mode too, because some of the logos are black.
          renderStop={({ logo, logoPadding = "14%", logoColor = "#FFF" }) => (
            <img src={logo} alt="" style={{ ...styles.logo, padding: logoPadding, backgroundColor: logoColor }} />
          )}
          renderLabel={({ title, shortTitle = title, years }) => (
            <Typography component="span" sx={styles.label}>
              {shortTitle}{" "}
              <Box component="span" sx={styles.years}>{years}</Box>
            </Typography>
          )}
          renderCard={(job) => (
            <Job job={job} reading={job.id === open} onRead={(reading) => setOpen(reading ? job.id : null)} />
          )}
        />
      </Box>
    </Card>
  );
}
