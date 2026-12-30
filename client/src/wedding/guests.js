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

// Schedule events that ask guests for their own answer.
export const eventShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
});

// In the order the guest list sorts them.
export const answers = [
  { key: "yes", attending: true, label: "Attending" },
  { key: "no", attending: false, label: "Not attending" },
  { key: "waiting", attending: null, label: "No answer yet" },
];

const listFormat = new Intl.ListFormat("en");

export function guestName(guest) {
  return guest.name || "Unnamed guest";
}

export function joinNames(guests) {
  return listFormat.format(guests.map(guestName));
}

// Names are typed as one line: the full name first, then any nicknames, split by commas.
export function splitNames(text) {
  const [name = "", ...aliases] = text.split(",").map((part) => part.trim()).filter(Boolean);
  return { name, aliases };
}
