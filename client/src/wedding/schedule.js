const DAY_MS = 24 * 60 * 60 * 1000;

// Without a time, a date like "2030-06-01" would be read as UTC, which is the day before in the US.
function parseDate(date) {
  return new Date(`${date}T00:00`);
}

export function daysUntil(date) {
  return Math.round((parseDate(date) - new Date().setHours(0, 0, 0, 0)) / DAY_MS);
}

export function countdown(date) {
  const days = daysUntil(date);
  return { 0: "Today", 1: "Tomorrow" }[days] || (days > 1 ? `In ${days} days` : "");
}

// A length of "short" gives "Sat, Jun 1", and "long" gives "Saturday, June 1".
export function formatDate(date, length) {
  return parseDate(date).toLocaleDateString("en-US", { weekday: length, month: length, day: "numeric" });
}
