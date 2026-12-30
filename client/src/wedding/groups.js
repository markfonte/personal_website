// Always the same one, so that nothing redraws because of it.
const none = [];

export const listOf = (entries) => (Array.isArray(entries) ? entries : none);

// An entry with only a heading starts a new group.
export function groupEntries(list) {
  const groups = [];
  for (const entry of listOf(list)) {
    if (entry.heading || groups.length === 0) {
      groups.push({ heading: entry.heading, icon: entry.icon, entries: [] });
    }
    if (!entry.heading) {
      groups.at(-1).entries.push(entry);
    }
  }
  return groups.filter((group) => group.entries.length > 0);
}

// The index of the entry that a link asked for with ?open=, or undefined.
export function linkedIndex(entries, linkedId) {
  const index = entries.findIndex(({ id }) => id && id === linkedId);
  return index < 0 ? undefined : index;
}
