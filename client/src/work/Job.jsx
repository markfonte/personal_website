import { useRef } from "react";
import { flushSync } from "react-dom";
import PropTypes from "prop-types";
import { Box, Button, ButtonBase, Typography } from "@mui/material";
import { ExpandLess, ExpandMore, PhotoLibraryOutlined } from "@mui/icons-material";
import PhotoViewer, { photoShape } from "../shared/PhotoViewer.jsx";
import { bordered } from "../shared/styles.js";
import { useOpenPhoto } from "../shared/useOpenPhoto.js";
import { smoothScrollTo } from "../shared/util/scroll.js";
import { OpenPicture } from "./Pictures.jsx";

// The card can be half as wide as the screen, so its own width decides.
const WIDE = "@container (min-width: 560px)";

const styles = {
  root: {
    ...bordered,
    height: "100%",
    overflow: "hidden",
    textAlign: "left",
    // Leaves the title and the stops in view above it.
    scrollMarginTop: "190px",
    [WIDE]: { display: "grid" },
  },
  closed: {
    [WIDE]: { gridTemplate: '"cover text" 1fr "cover more" auto / 42% 1fr' },
  },
  open: {
    [WIDE]: { gridTemplate: '"cover text" auto "story story" auto "more more" auto / 42% 1fr' },
  },
  cover: {
    gridArea: "cover",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    aspectRatio: "2 / 1",
    overflow: "hidden",
    // Drawn inside, because the card cuts off anything outside it.
    "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: "-3px" },
    [WIDE]: { aspectRatio: "auto", minHeight: "260px" },
  },
  photo: {
    position: "absolute",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  wideLogo: {
    width: "88%",
  },
  count: {
    position: "absolute",
    right: "8px",
    bottom: "8px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 8px",
    borderRadius: "999px",
    color: "common.white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  text: {
    gridArea: "text",
    padding: "16px 16px 0",
    [WIDE]: { padding: "20px 24px 0" },
  },
  title: {
    lineHeight: 1.25,
    textWrap: "balance",
  },
  role: {
    textWrap: "balance",
    whiteSpace: "pre-line",
  },
  skills: {
    marginTop: "10px",
    textWrap: "pretty",
  },
  summary: {
    marginTop: "12px",
    textWrap: "pretty",
  },
  story: {
    gridArea: "story",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "16px 16px 0",
    textWrap: "pretty",
    [WIDE]: { padding: "20px 24px 0" },
  },
  more: {
    gridArea: "more",
    padding: "4px 11px 8px",
    [WIDE]: { padding: "4px 19px 12px" },
  },
};

export default function Job({ job, reading, onRead }) {
  const { id, title, role, dates, skills, pictures = [], summary, story } = job;
  const { cover = pictures[0]?.small, coverPosition, wideLogo, logoColor } = job;
  const card = useRef(null);
  const photos = useOpenPhoto(pictures, id);

  const toggleStory = () => {
    flushSync(() => onRead(!reading));
    if (reading) {
      smoothScrollTo(card.current, "nearest");
    }
  };

  return (
    <Box ref={card} id={id} sx={[styles.root, reading ? styles.open : styles.closed]}>
      {cover ? (
        <ButtonBase
          aria-label={`Open picture: ${pictures[0].alt}`}
          onClick={() => photos.open(pictures[0])}
          sx={styles.cover}
        >
          <img src={cover} alt="" loading="lazy" style={{ ...styles.photo, objectPosition: coverPosition }} />
          {pictures.length > 1 ? (
            <Typography component="span" variant="caption" sx={styles.count}>
              <PhotoLibraryOutlined fontSize="inherit" />
              {pictures.length}
            </Typography>
          ) : null}
        </ButtonBase>
      ) : (
        <Box sx={styles.cover} style={{ backgroundColor: logoColor }}>
          <img src={wideLogo} alt="" loading="lazy" style={styles.wideLogo} />
        </Box>
      )}
      <Box sx={styles.text}>
        <Typography variant="h5" component="h2" sx={styles.title}>{title}</Typography>
        <Typography sx={styles.role}>{role}</Typography>
        <Typography variant="body2" color="textSecondary">{dates}</Typography>
        <Box sx={styles.summary}>{summary}</Box>
        {skills ? (
          <Typography variant="body2" color="textSecondary" sx={styles.skills}>{skills.join("\u00a0· ")}</Typography>
        ) : null}
      </Box>
      {reading ? (
        <Box sx={styles.story}>
          <OpenPicture value={photos.open}>{story}</OpenPicture>
        </Box>
      ) : null}
      <Box sx={styles.more}>
        {story ? (
          <Button
            size="small"
            aria-expanded={reading}
            endIcon={reading ? <ExpandLess /> : <ExpandMore />}
            onClick={toggleStory}
          >
            {reading ? "Read less" : "Read more"}
          </Button>
        ) : null}
      </Box>
      <PhotoViewer label={title} photos={pictures} start={photos.start} onClose={photos.close} />
    </Box>
  );
}

Job.propTypes = {
  job: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    dates: PropTypes.string.isRequired,
    skills: PropTypes.arrayOf(PropTypes.string),
    // The cover opens the first one, and shows it too unless it has an image of its own.
    // Without any, the cover is the wide logo.
    pictures: PropTypes.arrayOf(photoShape),
    cover: PropTypes.string,
    coverPosition: PropTypes.string,
    wideLogo: PropTypes.string,
    // Behind the wide logo.
    logoColor: PropTypes.string,
    summary: PropTypes.node.isRequired,
    story: PropTypes.node,
  }).isRequired,
  reading: PropTypes.bool.isRequired,
  onRead: PropTypes.func.isRequired,
};
