import PropTypes from "prop-types";
import { listOf } from "./groups.js";

const event = {
  title: PropTypes.string.isRequired,
  main: PropTypes.bool,
  rsvp: PropTypes.string,
  private: PropTypes.bool,
};

export const eventShape = PropTypes.shape(event);
export const askedEventShape = PropTypes.shape({ ...event, step: PropTypes.string.isRequired });

// The RSVP always asks about the wedding itself, even if no event on the schedule is marked "main".
export function withMainEvent(events) {
  return events.some((entry) => entry.main) ? events : [...events, { main: true, title: "The Wedding" }];
}

// The events the RSVP asks about, in the schedule's order. The one marked "main" is the wedding itself,
// and those with an "rsvp" id have their own answer, if the server sent one for this guest.
export function askedEvents({ schedule }, party) {
  const asked = listOf(schedule)
    .filter((entry) => entry.main || party.guests.every((guest) => entry.rsvp in guest.events));
  return withMainEvent(asked).map((entry) => ({ ...entry, step: entry.main ? "guests" : "event-" + entry.rsvp }));
}

// Takes a guest's saved answers or the ones in the form.
export function answerTo(event, { attending, events }) {
  return event.main ? attending : events[event.rsvp];
}

export function isAnswered(event, everyone) {
  return everyone.every((answers) => answerTo(event, answers) !== null);
}

// Whether a party has answered everything the RSVP asks them.
export function hasReplied(content, party) {
  return askedEvents(content, party).every((event) => isAnswered(event, party.guests));
}

export function isAnyoneComing(events, everyone) {
  return events.some((event) => everyone.some((answers) => answerTo(event, answers)));
}
