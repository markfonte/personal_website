import { useId } from "react";
import PropTypes from "prop-types";
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { weddingPhotoUrl } from "./api.js";
import { Rose } from "./Ornament.jsx";
import { joinLastWords } from "./textLinks.js";

const tint = (amount) => ({ palette }) => alpha(palette.secondary.main, amount);

const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
    width: "100%",
    maxWidth: "68ch",
    marginTop: "8px",
  },
  accordion: {
    width: "100%",
    border: 1,
    borderColor: "divider",
    // Doubled to win over the accordion's own corners.
    "&&": { borderRadius: "12px" },
    overflow: "hidden",
    "&::before": { display: "none" },
    "& .MuiAccordionSummary-root": {
      minHeight: "68px",
      backgroundColor: tint(0.08),
      "&:hover": { backgroundColor: tint(0.14) },
      "&.Mui-focusVisible": {
        borderRadius: "12px",
        outline: "2px solid",
        outlineOffset: "-4px",
      },
    },
    // App.css puts the arrow in the corner.
    "&& .MuiAccordionSummary-expandIconWrapper": { top: "22px", right: "16px", color: "secondary.main" },
  },
  title: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "1.3rem",
    "& > svg": { color: "secondary.main" },
  },
  story: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
    padding: "20px 16px 24px",
  },
  text: {
    lineHeight: 1.7,
    textWrap: "pretty",
  },
  aside: {
    fontStyle: "italic",
    textWrap: "balance",
  },
  signOff: {
    margin: "12px 0 4px",
    fontSize: { xs: "1.6rem", sm: "1.9rem" },
  },
  photo: {
    width: "100%",
    height: "auto",
    border: 1,
    borderColor: "divider",
    borderRadius: "16px",
    boxShadow: 3,
  },
  small: {
    maxWidth: "340px",
  },
};

// The photos inside load as soon as a guest opens the story, and not before.
const accordionSlotProps = { transition: { unmountOnExit: true } };

const photoShape = PropTypes.shape({
  photo: PropTypes.string.isRequired,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  caption: PropTypes.string.isRequired,
});

function StoryPhoto({ photo: { photo, width, height, caption }, small = false }) {
  return (
    <Box
      component="img"
      src={weddingPhotoUrl(photo)}
      alt={caption}
      width={width}
      height={height}
      loading={small ? "eager" : "lazy"}
      sx={[styles.photo, small && styles.small]}
    />
  );
}

StoryPhoto.propTypes = {
  photo: photoShape.isRequired,
  small: PropTypes.bool,
};

function StoryPart({ part }) {
  if (part.photo) {
    return <StoryPhoto photo={part} small />;
  }
  if (part.aside) {
    return <Typography variant="body2" color="text.secondary" sx={styles.aside}>{part.aside}</Typography>;
  }
  return <Typography sx={styles.text}>{joinLastWords(part)}</Typography>;
}

const partShape = PropTypes.oneOfType([
  PropTypes.string,
  photoShape,
  PropTypes.shape({ aside: PropTypes.string.isRequired }),
]);

StoryPart.propTypes = {
  part: partShape.isRequired,
};

export default function WeddingStory({ title, parts, signOff, lastPhoto }) {
  const id = useId();
  return (
    <Box sx={styles.root}>
      <Accordion disableGutters elevation={0} slotProps={accordionSlotProps} sx={styles.accordion}>
        <AccordionSummary id={`${id}-title`} aria-controls={`${id}-story`} expandIcon={<ExpandMore />}>
          <Typography component="span" variant="h6" sx={styles.title}><Rose size={26} />{title}</Typography>
        </AccordionSummary>
        <AccordionDetails sx={styles.story}>
          {parts.map((part, index) => <StoryPart key={index} part={part} />)}
        </AccordionDetails>
      </Accordion>
      {signOff ? <Typography variant="h4" component="p" sx={styles.signOff}>{signOff}</Typography> : null}
      {lastPhoto ? <StoryPhoto photo={lastPhoto} /> : null}
    </Box>
  );
}

WeddingStory.propTypes = {
  title: PropTypes.string.isRequired,
  parts: PropTypes.arrayOf(partShape).isRequired,
  signOff: PropTypes.string,
  lastPhoto: photoShape,
};
