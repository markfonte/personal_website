// An entry with only a heading starts a new group.
export function groupEntries(list) {
  const groups = [];
  for (const entry of Array.isArray(list) ? list : []) {
    if (entry.heading || groups.length === 0) {
      groups.push({ heading: entry.heading, icon: entry.icon, entries: [] });
    }
    if (!entry.heading) {
      groups.at(-1).entries.push(entry);
    }
  }
  return groups.filter((group) => group.entries.length > 0);
}
