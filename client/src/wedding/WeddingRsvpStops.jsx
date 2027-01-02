import PropTypes from "prop-types";
import { Box, ButtonBase, Typography } from "@mui/material";
import { MailOutlined, RestaurantOutlined } from "@mui/icons-material";
import { Stop, StopRow, stopButton, stopLabel } from "../shared/Stops.jsx";
import { askedEventShape } from "./rsvpEvents.js";
import { EventStop } from "./WeddingSchedule.jsx";

const STOP_SIZE = 48;

const styles = {
  stops: {
    display: "flex",
  },
  button: {
    ...stopButton,
    flex: "1 1 0",
    flexDirection: "column",
  },
  ahead: {
    color: "text.secondary",
  },
};

const otherStops = {
  details: { label: "Details", icon: <RestaurantOutlined fontSize="inherit" /> },
  last: { label: "Finish", icon: <MailOutlined fontSize="inherit" /> },
};

// Where the guest is in the RSVP. Tapping an earlier stop goes back to it.
export default function RsvpStops({ steps, current, events, onGoBack }) {
  const position = steps.indexOf(current);
  return (
    <StopRow count={steps.length} selected={position} stopSize={STOP_SIZE} line>
      <Box role="group" aria-label={`Step ${position + 1} of ${steps.length}`} sx={styles.stops}>
        {steps.map((step, index) => {
          const event = events.find((entry) => entry.step === step);
          const { label, icon } = event
            ? { label: event.title, icon: <EventStop icon={event.icon} /> }
            : otherStops[step];
          return (
            <ButtonBase
              key={step}
              disableRipple
              disabled={index >= position}
              aria-current={index === position ? "step" : undefined}
              onClick={() => onGoBack(step)}
              sx={styles.button}
            >
              <Stop size={STOP_SIZE} reached={index < position} selected={index === position}>{icon}</Stop>
              <Typography component="span" variant="body2" sx={[stopLabel(steps.length), index > position && styles.ahead]}>
                {label}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </StopRow>
  );
}

RsvpStops.propTypes = {
  steps: PropTypes.arrayOf(PropTypes.string).isRequired,
  current: PropTypes.string.isRequired,
  events: PropTypes.arrayOf(askedEventShape).isRequired,
  onGoBack: PropTypes.func.isRequired,
};
