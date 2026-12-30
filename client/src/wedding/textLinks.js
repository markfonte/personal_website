const LINK = /\[([^\]]+)\]\((\/[^)]+)\)/;

// Splits "Come to [the party](/ellie/schedule)!" into plain text and links to pages on this site.
export function splitLinks(text = "") {
  const parts = text.split(LINK);
  const split = [];
  for (let i = 0; i < parts.length; i += 3) {
    split.push({ text: parts[i] });
    if (i + 1 < parts.length) {
      split.push({ text: parts[i + 1], url: parts[i + 2] });
    }
  }
  return split.filter((part) => part.text);
}

// Keeps the last two words of each paragraph on one line, so none of them ends up alone.
// Any more would leave a gap at the end of the line above on phones.
export function joinLastWords(text) {
  return text.replace(/ (\S+)$/gm, "\u00a0$1");
}
