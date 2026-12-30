// Keeps the RSVP in this browser tab, so checking another page or reloading doesn't lose it.
// Rename the key when the form's fields change, so an old one left in a tab is never opened.
const KEY = "wedding-rsvp-events";

export function loadDraft() {
  return JSON.parse(sessionStorage.getItem(KEY));
}

export function saveDraft(draft) {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function forgetDraft() {
  sessionStorage.removeItem(KEY);
}
