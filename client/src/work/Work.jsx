import { lazy, Suspense, useEffect } from "react";
import { Typography, Box } from "@mui/material";
import PropTypes from "prop-types";
import CardColumns from "../shared/CardColumns.jsx";
import CardLoader from "../shared/CardLoader.jsx";
import ScrollToCard from "../shared/ScrollToCard.jsx";
import InteractionCard from "../shared/InteractionCard.jsx";
const LAZCard = lazy(() => import("./LazCard.jsx"));
const RevolutionUC8Card = lazy(() => import("./Revolutionuc8Card.jsx"));
const Spartahack5Card = lazy(() => import("./Spartahack5Card.jsx"));
const Grizzhacks3Card = lazy(() => import("./Grizzhacks3Card.jsx"));
const CompletedCourseworkCard = lazy(() =>
  import("./CompletedCourseworkCard.jsx")
);
const SpotlightCard = lazy(() => import("./SpotlightCard.jsx"));
const DoggieDoodlesCard = lazy(() => import("./DoggieDoodlesCard.jsx"));
const JPMorganCard = lazy(() => import("./JpmorganCard.jsx"));
const RoadMapperCard = lazy(() => import("./RoadMapperCard.jsx"));
const MISymptomsCard = lazy(() => import("./MiSymptomsCard.jsx"));
const AmazonCard = lazy(() => import("./AmazonCard.jsx"));
const MHacks12Card = lazy(() => import("./Mhacks12Card.jsx"));
const WalklensCard = lazy(() => import("./WalklensCard.jsx"));
const ClippCard = lazy(() => import("./ClippCard.jsx"));
const JustlightCard = lazy(() => import("./JustlightCard.jsx"));
const TeslaCard = lazy(() => import("./TeslaCard.jsx"));
const IndexCard = lazy(() => import("../shared/IndexCard.jsx"));

const cards = [
  TeslaCard,
  JustlightCard,
  AmazonCard,
  JPMorganCard,
  LAZCard,
  CompletedCourseworkCard,
  MISymptomsCard,
  MHacks12Card,
  WalklensCard,
  Spartahack5Card,
  ClippCard,
  RoadMapperCard,
  RevolutionUC8Card,
  Grizzhacks3Card,
  SpotlightCard,
  DoggieDoodlesCard,
];
const rightCards = cards.filter((_, i) => i % 2);

const styles = {
  root: {
    justifyContent: "start",
  },
  title: {
    marginBottom: "16px",
  },
};

export default function Work({ isDarkTheme }) {
  useEffect(() => {
    document.title = "Work | Mark Fonte";

    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = "https://mark.fonte.com/work";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <Box sx={styles.root}>
      <Typography sx={styles.title} variant="h6">
        My full time jobs, internships, side projects, hackathon projects and
        schooling
      </Typography>
      <Suspense fallback={<CardLoader />}>
        <CardColumns
          cards={cards}
          rightCards={rightCards}
          isDarkTheme={isDarkTheme}
        />
        <IndexCard />
        <InteractionCard likeName="work" />
        <ScrollToCard />
      </Suspense>
    </Box>
  );
}

Work.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
