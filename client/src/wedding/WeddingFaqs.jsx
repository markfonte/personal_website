import { useId } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from "@mui/material";
import {
  CheckroomOutlined,
  DirectionsCarOutlined,
  DirectionsOutlined,
  ExpandMore,
  LuggageOutlined,
  MailOutlined,
} from "@mui/icons-material";
import { groupEntries } from "./groups.js";
import { Rose } from "./Ornament.jsx";
import PageButton from "./PageButton.jsx";
import { linkShape } from "./PhotoCard.jsx";
import { stopLabel } from "./Stops.jsx";
import SwipeCards from "./SwipeCards.jsx";
import { WeddingPage, mapsUrl } from "./Wedding.jsx";

const icons = {
  travel: LuggageOutlined,
  clothes: CheckroomOutlined,
  car: DirectionsCarOutlined,
  rsvp: MailOutlined,
};

const styles = {
  card: {
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    overflow: "hidden",
    textAlign: "left",
  },
  question: {
    // The built-in line disappears between two open questions.
    "&::before": { display: "none" },
    "& + &": { borderTop: 1, borderColor: "divider" },
    "&& .Mui-focusVisible": {
      borderRadius: "12px",
      backgroundColor: "transparent",
      outline: "2px solid",
      outlineOffset: "-4px",
    },
    // App.css centers the accordions on the main site's cards.
    "&& .MuiAccordionSummary-root": { gap: "12px", minHeight: "56px", padding: "12px 16px" },
    "&& .MuiAccordionSummary-content": { justifyContent: "flex-start", textAlign: "left" },
    "&& .MuiAccordionSummary-expandIconWrapper": { position: "static", color: "secondary.main" },
  },
  title: {
    lineHeight: 1.3,
    textWrap: "pretty",
  },
  answer: {
    padding: "0 16px 20px",
  },
  text: {
    whiteSpace: "pre-line",
    textWrap: "pretty",
  },
  buttons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "16px",
    "& > *": { minHeight: "44px" },
  },
};

function Question({ question: { title, details, address, link } }) {
  const id = useId();
  return (
    <Accordion disableGutters elevation={0} sx={styles.question}>
      <AccordionSummary id={`${id}-question`} aria-controls={`${id}-answer`} expandIcon={<ExpandMore />}>
        <Typography component="span" variant="h6" sx={styles.title}>{title}</Typography>
      </AccordionSummary>
      <AccordionDetails sx={styles.answer}>
        <Typography sx={styles.text}>{details}</Typography>
        {address || link ? (
          <Box sx={styles.buttons}>
            {address ? (
              <Button variant="contained" color="secondary" startIcon={<DirectionsOutlined />} href={mapsUrl(address)}>
                Directions
              </Button>
            ) : null}
            {link ? <PageButton to={link.url}>{link.label}</PageButton> : null}
          </Box>
        ) : null}
      </AccordionDetails>
    </Accordion>
  );
}

Question.propTypes = {
  question: PropTypes.shape({
    title: PropTypes.string.isRequired,
    details: PropTypes.string.isRequired,
    address: PropTypes.string,
    link: linkShape,
  }).isRequired,
};

export default function WeddingFaqs() {
  const { content } = useOutletContext();
  const topics = groupEntries(content.faqs).map(({ heading, icon, entries }) => ({
    title: heading || "Questions",
    Icon: icons[icon],
    questions: entries,
  }));
  return (
    <WeddingPage title="FAQs">
      {topics.length > 0 ? (
        <SwipeCards
          id="faqs"
          label="Topics"
          items={topics}
          renderStop={({ Icon }) => Icon ? <Icon fontSize="inherit" /> : <Rose size={28} />}
          renderLabel={(topic) => (
            <Typography component="span" variant="body2" sx={stopLabel(topics.length)}>{topic.title}</Typography>
          )}
          renderCard={(topic) => (
            <Box sx={styles.card}>
              {topic.questions.map((question) => (
                <Question key={question.title} question={question} />
              ))}
            </Box>
          )}
        />
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}
