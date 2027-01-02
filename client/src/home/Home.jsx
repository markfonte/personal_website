import { Fragment, lazy, Suspense, useEffect } from "react";
import PageLike from "../shared/PageLike.jsx";
const GimbleCard = lazy(() => import("./GimbleCard.jsx"));
const TechStackCard = lazy(() => import("./TechStackCard.jsx"));
const RobotaxiCard = lazy(() => import("./RobotaxiCard.jsx"));
const WelcomeCard = lazy(() => import("./WelcomeCard.jsx"));
const WorkCard = lazy(() => import("../work/WorkCard.jsx"));
const ContactCard = lazy(() => import("./ContactCard.jsx"));
import PropTypes from "prop-types";
import { Link as RouterLink } from "react-router";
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

// Each color is a pair of classes in App.css, one per theme.
const bio = [
  { name: "Tesla", text: "senior developer + team lead", link: "/#tesla_card", color: "tesla-color" },
  { before: "ex-", name: "JustLight", text: "software team lead", link: "/#justlight_card", color: "justlight-color" },
  { before: "ex-", name: "AWS", text: "developer", link: "/#amazon_card", color: "amazon-color" },
  { name: "University of Michigan", text: "computer science", link: "/#michigan_card", color: "michigan-color" },
  { name: "Full stack", text: "developer", color: "full-stack-color" },
];
// Wide screens show this many on the first line.
const FIRST_LINE_COUNT = 3;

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
  // Phones show one part per line.
  part: {
    display: { xs: "block", sm: "inline-block" },
    textWrap: "balance",
  },
  dot: {
    display: { xs: "none", sm: "inline" },
  },
  // Wide screens start a new line here, instead of leaving the dot at the end of this one.
  lineEnd: {
    display: { xs: "none", sm: "inline", md: "block" },
    height: { md: 0 },
    visibility: { md: "hidden" },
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

  return (
    <Box sx={styles.root}>
      <Typography sx={styles.title} variant="h6">
        {bio.map(({ before, name, text, link, color }, i) => {
          const className = `${color}-${isDarkTheme ? "light" : "dark"}`;
          return (
            <Fragment key={name}>
              {i > 0 ? (
                <Box component="span" sx={i === FIRST_LINE_COUNT ? styles.lineEnd : styles.dot}>{" · "}</Box>
              ) : null}
              <Box component="span" sx={styles.part}>
                {before}
                {link ? (
                  <Link component={RouterLink} to={link} className={className} underline="hover">{name}</Link>
                ) : (
                  <span className={className}>{name}</span>
                )}{" "}
                {text}
              </Box>
            </Fragment>
          );
        })}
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
