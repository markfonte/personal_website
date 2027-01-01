import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  ButtonBase,
  Card,
  CardActions,
  CardHeader,
  IconButton,
  Link,
  Tooltip,
  Typography,
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PropTypes from "prop-types";

import LikeButton from "../shared/LikeButton";
import PhotoViewer, { photoShape } from "../shared/PhotoViewer.jsx";
import { useOpenPhoto } from "../shared/useOpenPhoto.js";
import { smoothScrollTo } from "../shared/util/scroll.js";
import { CalendarArt, NewsArt } from "./cardArt.jsx";
import { newsArticles } from "./newsArticles.jsx";

import githubLogoLight from "../static/logos/github_logo_light.svg";
import githubLogoDark from "../static/logos/github_logo_dark.svg";
import linkedinLogo from "../static/logos/linkedin_logo.svg";
import instagramLogo from "../static/logos/instagram_logo.svg";
import xLogoLight from "../static/logos/x_logo_light.svg";
import xLogoDark from "../static/logos/x_logo_dark.svg";

const START_COUNT = 2;
const MORE_COUNT = 4;
const SHORT_LINES = 6;
// A "Read more" that only adds a line or two isn't worth a tap.
const MAX_LINES = 8;

const pictures = newsArticles.map(({ picture }) => picture);

const githubLink = `https://github.com/markfonte`;
const linkedinLink = `https://linkedin.com/in/mark-fonte/`;
const instagramLink = `https://www.instagram.com/mark_fonte21/`;
const xLink = `https://x.com/markfonte`;

const links = [
  {
    name: "GitHub",
    image: githubLogoLight,
    imageDark: githubLogoDark,
    link: githubLink,
  },
  {
    name: "LinkedIn",
    image: linkedinLogo,
    link: linkedinLink,
  },
  {
    name: "Instagram",
    image: instagramLogo,
    link: instagramLink,
  },
  {
    name: "X",
    image: xLogoLight,
    imageDark: xLogoDark,
    link: xLink,
  },
];

const styles = {
  cardActionIcon: {
    width: "24px",
    height: "24px",
  },
  articles: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
    columnGap: "16px",
    maxWidth: "764px",
    margin: "0 auto",
    padding: "12px 12px 0",
  },
  // Side-by-side articles share their rows, so their buttons line up and stay put when a note opens.
  article: {
    display: "grid",
    gridRow: "span 4",
    gridTemplateRows: "subgrid",
    justifySelf: "center",
    width: "100%",
    maxWidth: "374px",
    marginBottom: "16px",
    textAlign: "center",
    scrollMarginTop: "12px",
  },
  picture: {
    width: "100%",
    aspectRatio: "16 / 10",
    // Keeps tall pictures from stretching it.
    overflow: "hidden",
    // Drawn inside, because the card cuts off anything outside it.
    "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: "-3px" },
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  text: {
    padding: "8px 12px 0",
  },
  blurb: {
    display: "-webkit-box",
    overflow: "hidden",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: SHORT_LINES,
  },
  linkRow: {
    padding: "4px 0",
  },
  note: {
    background: "none",
    boxShadow: "none",
    "&:before": { display: "none" },
    "&.Mui-expanded": { margin: 0 },
  },
  noteTitle: {
    padding: "0 8px",
    minHeight: "40px !important",
    "& .MuiAccordionSummary-content": {
      margin: "8px 0 !important",
    },
  },
  more: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    paddingBottom: "12px",
  },
};

// Long text starts cut off, with a button to read the rest.
function Blurb({ children }) {
  const text = useRef(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const lines = text.current.scrollHeight / parseFloat(window.getComputedStyle(text.current).lineHeight);
      setLong(Math.round(lines) > MAX_LINES);
    };
    // The observer alone would be too late for a link that scrolls to an article.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Typography ref={text} variant="body1" sx={long && !open ? styles.blurb : undefined}>
        {children}
      </Typography>
      {long ? (
        <Button size="small" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Read less" : "Read more"}
        </Button>
      ) : null}
    </>
  );
}

Blurb.propTypes = {
  children: PropTypes.node.isRequired,
};

function Article({ article, onOpenPicture }) {
  const { id, title, date, link, linkText, picture, blurb, isQuote, noteTitle, note } = article;
  return (
    <Card raised id={`news_${id}`} sx={styles.article}>
      <ButtonBase aria-label={`Open picture: ${picture.alt}`} onClick={onOpenPicture} sx={styles.picture}>
        <img
          src={picture.src}
          alt=""
          style={{ ...styles.image, objectPosition: picture.position }}
          loading="lazy"
        />
      </ButtonBase>
      <Box sx={styles.text}>
        <Link variant="h5" href={link} underline="hover">
          {title}
        </Link>
        <Typography variant="subtitle1">
          <CalendarArt date={date} />
          {date}
        </Typography>
        <Blurb>{isQuote ? <i>&quot;{blurb}&quot;</i> : blurb}</Blurb>
      </Box>
      <Box sx={styles.linkRow}>
        <Button component="a" href={link}>
          {linkText}
        </Button>
      </Box>
      {note ? (
        <Accordion sx={styles.note}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={styles.noteTitle}>
            <Typography variant="button" color="primary">
              {noteTitle ?? "Why is this relevant?"}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ padding: "0 16px 16px" }}>
            <Typography variant="body2" color="textSecondary">
              {note}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ) : null}
    </Card>
  );
}

Article.propTypes = {
  article: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired,
    linkText: PropTypes.string.isRequired,
    picture: photoShape.isRequired,
    blurb: PropTypes.node.isRequired,
    isQuote: PropTypes.bool,
    noteTitle: PropTypes.string,
    note: PropTypes.string,
  }).isRequired,
  onOpenPicture: PropTypes.func.isRequired,
};

export default function NewsCard({ isDarkTheme }) {
  const { hash } = useLocation();
  // A link to one article needs it on the page from the start.
  const [count, setCount] = useState(() =>
    Math.max(START_COUNT, newsArticles.findIndex(({ id }) => `#news_${id}` === hash) + 1),
  );
  const card = useRef(null);
  const list = useRef(null);
  const moreButton = useRef(null);
  const { start, open, close } = useOpenPhoto(pictures);

  // Both buttons can disappear when tapped, so the keyboard focus moves somewhere that makes sense.
  const showMore = () => {
    flushSync(() => setCount(count + MORE_COUNT));
    list.current.children[count].querySelector("a").focus({ preventScroll: true });
  };

  const showLess = () => {
    flushSync(() => setCount(START_COUNT));
    moreButton.current.focus({ preventScroll: true });
    smoothScrollTo(card.current, "start");
  };

  return (
    <Card raised id="news_card" className="large-card" ref={card}>
      <CardHeader className="card-header" title={<>Recent News <NewsArt /></>} sx={{ marginTop: "16px" }} />
      <Box ref={list} sx={styles.articles}>
        {newsArticles.slice(0, count).map((article) => (
          <Article key={article.id} article={article} onOpenPicture={() => open(article.picture)} />
        ))}
      </Box>
      <Box sx={styles.more}>
        {count < newsArticles.length ? (
          <Button ref={moreButton} variant="outlined" onClick={showMore}>
            Show more news
          </Button>
        ) : null}
        {count > START_COUNT ? <Button onClick={showLess}>Show less</Button> : null}
      </Box>
      <PhotoViewer label="Recent News" photos={pictures} start={start} onClose={close} />
      <hr />
      <CardActions sx={{ justifyContent: "flex-end" }}>
        {links.map((link) => (
          <Tooltip title={"see my " + link.name} key={link.name} arrow>
            <IconButton aria-label={link.name} href={link.link} size="medium">
              <img
                src={
                  !isDarkTheme && link.imageDark ? link.imageDark : link.image
                }
                style={styles.cardActionIcon}
                alt={link.name + " button"}
              />
            </IconButton>
          </Tooltip>
        ))}
        <LikeButton likeType="card" likeName="news_card" />
      </CardActions>
    </Card>
  );
}

NewsCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
