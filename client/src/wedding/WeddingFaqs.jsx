import { useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";
import { useOutletContext, useSearchParams } from "react-router";
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from "@mui/material";
import {
  CheckroomOutlined,
  DirectionsCarOutlined,
  DirectionsOutlined,
  ExpandMore,
  LuggageOutlined,
  MailOutlined,
} from "@mui/icons-material";
import { stopLabel } from "../shared/Stops.jsx";
import AppListing, { appShape } from "./AppListing.jsx";
import { groupEntries } from "./groups.js";
import LinkedText from "./LinkedText.jsx";
import { mapsUrl } from "./mapsUrl.js";
import { Rose } from "./Ornament.jsx";
import PageButton from "./PageButton.jsx";
import { linkShape } from "./PhotoCard.jsx";
import RememberedCards from "./RememberedCards.jsx";
import { bordered, focusRing } from "./styles.js";
import WeddingPage from "./WeddingPage.jsx";

const icons = {
  travel: LuggageOutlined,
  clothes: CheckroomOutlined,
  car: DirectionsCarOutlined,
  rsvp: MailOutlined,
};

const styles = {
  card: {
    ...bordered,
    overflow: "hidden",
    textAlign: "left",
  },
  question: {
    // The built-in line disappears between two open questions.
    "&::before": { display: "none" },
    "& + &": { borderTop: 1, borderColor: "divider" },
    // App.css centers the accordions on the main site's cards.
    "&& .MuiAccordionSummary-root": {
      gap: "12px",
      minHeight: "56px",
      padding: "12px 16px",
      scrollMarginTop: "10vh",
      "&.Mui-focusVisible": {
        borderRadius: "12px",
        backgroundColor: "transparent",
        ...focusRing,
        outlineOffset: "-4px",
      },
    },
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
  app: {
    marginTop: "20px",
  },
  buttons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "16px",
    "& > *": { minHeight: "44px" },
  },
};

function Question({ question: { title, details, app, address, link }, open }) {
  const id = useId();
  const summary = useRef(null);

  useEffect(() => {
    if (open) {
      summary.current.scrollIntoView();
      summary.current.focus({ preventScroll: true });
    }
  }, [open]);

  return (
    <Accordion defaultExpanded={open} disableGutters elevation={0} sx={styles.question}>
      <AccordionSummary
        ref={summary}
        id={`${id}-question`}
        aria-controls={`${id}-answer`}
        expandIcon={<ExpandMore />}
      >
        <Typography component="span" variant="h6" sx={styles.title}>{title}</Typography>
      </AccordionSummary>
      <AccordionDetails sx={styles.answer}>
        <Typography sx={styles.text}><LinkedText>{details}</LinkedText></Typography>
        {app ? <Box sx={styles.app}><AppListing app={app} /></Box> : null}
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
    app: appShape,
    address: PropTypes.string,
    link: linkShape,
  }).isRequired,
  open: PropTypes.bool.isRequired,
};

export default function WeddingFaqs() {
  const { content } = useOutletContext();
  const [params] = useSearchParams();
  // A # can't name the question, because the login page reads what follows it as a password.
  const isOpen = (question) => question.id === params.get("open");
  const topics = groupEntries(content.faqs).map(({ heading, icon, entries }) => ({
    title: heading || "Questions",
    Icon: icons[icon],
    questions: entries,
  }));
  const linked = topics.findIndex((topic) => topic.questions.some(isOpen));
  return (
    <WeddingPage title="FAQs">
      {topics.length > 0 ? (
        <RememberedCards
          id="faqs"
          label="Topics"
          items={topics}
          start={linked < 0 ? undefined : linked}
          renderStop={({ Icon }) => Icon ? <Icon fontSize="inherit" /> : <Rose size={28} />}
          renderLabel={(topic) => (
            <Typography component="span" variant="body2" sx={stopLabel(topics.length)}>{topic.title}</Typography>
          )}
          renderCard={(topic) => (
            <Box sx={styles.card}>
              {topic.questions.map((question) => (
                <Question key={question.title} question={question} open={isOpen(question)} />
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
