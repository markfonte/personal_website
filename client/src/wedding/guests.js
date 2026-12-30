import PropTypes from "prop-types";

export const guestShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  aliases: PropTypes.arrayOf(PropTypes.string).isRequired,
  attending: PropTypes.bool,
  dietary: PropTypes.string.isRequired,
  events: PropTypes.objectOf(PropTypes.bool).isRequired,
  updated: PropTypes.string,
  needsName: PropTypes.bool.isRequired,
});

export const partyShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  updated: PropTypes.string,
  note: PropTypes.string.isRequired,
  songs: PropTypes.arrayOf(PropTypes.string).isRequired,
  guests: PropTypes.arrayOf(guestShape).isRequired,
});

// In the order the guest list sorts them.
export const answers = [
  { key: "yes", attending: true, label: "Attending" },
  { key: "no", attending: false, label: "Not attending" },
  { key: "waiting", attending: null, label: "No answer yet" },
];

// For a guest's answer to any event, which is missing until they give one.
export function answerLabel(attending = null) {
  return answers.find((answer) => answer.attending === attending).label;
}

// The guest list's answers are about the wedding itself, so other events don't count here.
export function isWaiting(party) {
  return party.guests.some((guest) => guest.attending === null);
}

const listFormat = new Intl.ListFormat("en");

export function joinNames(guests) {
  return listFormat.format(guests.map(({ name }) => name));
}

// The guests who share each need, with the most common need first. They type these, so "Vegan" and "vegan" are the same.
export function dietaryNeeds(guests) {
  const sameNeed = Map.groupBy(guests.filter((guest) => guest.dietary), (guest) => guest.dietary.toLowerCase());
  return [...sameNeed.values()].sort((a, b) => b.length - a.length || a[0].dietary.localeCompare(b[0].dietary));
}

// Names are typed as one line: the full name first, then any nicknames, split by commas.
export function splitNames(text) {
  const [name = "", ...aliases] = text.split(",").map((part) => part.trim()).filter(Boolean);
  return { name, aliases };
}
