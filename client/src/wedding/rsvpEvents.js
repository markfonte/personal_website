import PropTypes from "prop-types";

export const askedEventShape = PropTypes.shape({
  step: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  main: PropTypes.bool,
  rsvp: PropTypes.string,
});

// The events the RSVP asks about, in the schedule's order. The one marked "main" is the wedding itself,
// and those with an "rsvp" id have their own answer, if the server sent one for this guest.
export function askedEvents({ schedule }, party) {
  const asked = (Array.isArray(schedule) ? schedule : [])
    .filter((entry) => entry.main || party.guests.every((guest) => entry.rsvp in guest.events));
  if (!asked.some((entry) => entry.main)) {
    asked.push({ main: true, title: "The Wedding" });
  }
  return asked.map((entry) => ({ ...entry, step: entry.main ? "guests" : "event-" + entry.rsvp }));
}

// Takes a guest's saved answers or the ones in the form.
export function answerTo(event, { attending, events }) {
  return event.main ? attending : events[event.rsvp];
}

export function isAnswered(event, everyone) {
  return everyone.every((answers) => answerTo(event, answers) !== null);
}

export function isAnyoneComing(events, everyone) {
  return events.some((event) => everyone.some((answers) => answerTo(event, answers)));
}
