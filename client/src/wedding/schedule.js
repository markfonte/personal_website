const DAY_MS = 24 * 60 * 60 * 1000;

// Without a time, a date like "2030-06-01" would be read as UTC, which is the day before in the US.
function parseDate(date) {
  return new Date(`${date}T00:00`);
}

function daysUntil(date) {
  return Math.round((parseDate(date) - new Date().setHours(0, 0, 0, 0)) / DAY_MS);
}

export function countdown(date) {
  const days = daysUntil(date);
  return { 0: "Today", 1: "Tomorrow" }[days] || (days > 1 ? `In ${days} days` : "");
}

export function isUpcoming(event) {
  return daysUntil(event.date) >= 0;
}

// Opens the Schedule on the event a link asked for or, from the day of the first event, on the next one.
// Before that it's undefined, which leaves it to the one a guest last looked at.
export function openingEvent(events, linkedId) {
  const linked = events.findIndex((event) => event.id && event.id === linkedId);
  if (linked >= 0) {
    return linked;
  }
  const started = events.some((event) => daysUntil(event.date) <= 0);
  return started ? Math.max(events.findIndex(isUpcoming), 0) : undefined;
}

// The API sends these only to guests who logged in with the private password.
export function privateEvents(content) {
  return Array.isArray(content?.schedule) ? content.schedule.filter((event) => event.private) : [];
}

// A length of "short" gives "Sat, Jun 1", and "long" gives "Saturday, June 1".
export function formatDate(date, length) {
  return parseDate(date).toLocaleDateString("en-US", { weekday: length, month: length, day: "numeric" });
}
