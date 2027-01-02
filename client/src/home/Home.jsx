import { lazy, Suspense, useEffect } from "react";
import PageLike from "../shared/PageLike.jsx";
const GimbleCard = lazy(() => import("./GimbleCard.jsx"));
const TechStackCard = lazy(() => import("./TechStackCard.jsx"));
const RobotaxiCard = lazy(() => import("./RobotaxiCard.jsx"));
const WelcomeCard = lazy(() => import("./WelcomeCard.jsx"));
const WorkCard = lazy(() => import("../work/WorkCard.jsx"));
const ContactCard = lazy(() => import("./ContactCard.jsx"));
import PropTypes from "prop-types";
import { Typography, Link, Box } from "@mui/material";
import CardColumns from "../shared/CardColumns.jsx";
import CardLoader from "../shared/CardLoader.jsx";
import ScrollToCard from "../shared/ScrollToCard.jsx";
import NewsCard from "./NewsCard.jsx";

const cards = [
  WelcomeCard,
  NewsCard,
  WorkCard,
  GimbleCard,
  TechStackCard,
  RobotaxiCard,
  ContactCard,
];
const rightCards = [NewsCard, WorkCard, RobotaxiCard, ContactCard];

const teslaLink = "https://www.tesla.com/";
const umichLink = "https://umich.edu/";
const awsLink = `https://aws.amazon.com/`;

const styles = {
  root: {
    justifyContent: "start",
  },
  title: {
    margin: "auto",
    marginBottom: "16px",
    maxWidth: "1100px",
    textAlign: "center",
    justifyContent: "center",
  },
  // Wide screens start a new line here, instead of leaving the dot at the end of this one.
  lineEnd: {
    display: { lg: "block" },
    height: { lg: 0 },
    visibility: { lg: "hidden" },
  },
};

export default function Home({ isDarkTheme }) {
  useEffect(() => {
    document.title = "Mark Fonte";

    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = "https://mark.fonte.com";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const justlightColor = isDarkTheme
    ? "justlight-color-light"
    : "justlight-color-dark";
  const teslaColor = isDarkTheme ? "tesla-color-light" : "tesla-color-dark";
  const amazonColor = isDarkTheme ? "amazon-color-light" : "amazon-color-dark";
  const michiganColor = isDarkTheme
    ? "michigan-color-light"
    : "michigan-color-dark";
  const fullStackColor = isDarkTheme
    ? "full-stack-color-light"
    : "full-stack-color-dark";

  return (
    <Box sx={styles.root}>
      <Typography sx={styles.title} variant="h6">
        {" "}
        <Link href={teslaLink} className={teslaColor} underline="hover">
          Tesla
        </Link>{" "}
        senior software engineering team lead · ex-
        <span className={justlightColor}>JustLight</span>{" "}
        software engineering team lead · ex-
        <Link href={awsLink} className={amazonColor} underline="hover">
          AWS
        </Link>{" "}
        software engineer
        <Box component="span" sx={styles.lineEnd}>{" · "}</Box>
        <Link href={umichLink} className={michiganColor} underline="hover">
          University of Michigan
        </Link>{" "}
        computer science in engineering ·{" "}
        <span className={fullStackColor}>Full stack</span>{" "}
        developer
      </Typography>
      <Suspense fallback={<CardLoader />}>
        <CardColumns
          cards={cards}
          rightCards={rightCards}
          isDarkTheme={isDarkTheme}
        />
        <PageLike likeName="home" />
        <ScrollToCard />
      </Suspense>
    </Box>
  );
}

Home.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
