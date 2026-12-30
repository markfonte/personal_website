import { isAnswered } from "./rsvpEvents.js";

export const BLANK_FORM = { name: "", party: null, answers: {}, songs: [], songText: "", note: "", noGifts: false };

// The form for an invitation that was looked up, starting from its saved answers.
export function formFor(name, party) {
  return {
    ...BLANK_FORM,
    name,
    party,
    answers: Object.fromEntries(party.guests.map((guest) => [
      guest.id,
      { attending: guest.attending, dietary: "", events: guest.events },
    ])),
    songs: party.songs,
    // Anyone who said yes before has already checked the box.
    noGifts: party.guests.some((guest) => guest.attending),
  };
}

// The steps left to walk through. A saved RSVP has none and is updated one part at a time,
// unless someone new is coming and has the other steps to fill in, or an event was added since.
export function stepsToWalk({ party, answers }, events) {
  const someoneNew = party.guests.some((guest) => answers[guest.id].attending && !guest.attending);
  const steps = events
    .filter((event) => !isAnswered(event, party.guests) || (event.main && someoneNew))
    .map((event) => event.step);
  if (!steps.includes("guests")) {
    return steps;
  }
  const nobodyComing = party.guests.every((guest) => answers[guest.id].attending === false);
  return nobodyComing ? [...steps, "last"] : [...steps, "details", "last"];
}

// The RSVP left open in this tab, to pick up when coming back from another page. One that was finished
// for someone else is left out, so the remembered guest gets their own.
export function draftToOpen(draft, guest) {
  const finished = ["summary", "done"].includes(draft?.step);
  return finished && guest && draft.form.party.id !== guest.party.id ? null : draft;
}

// The browser's history can lead back to a step that doesn't fit the invitation that's open now.
export function fittingStep(form, events, step) {
  if (!form.party || !step || step === "find") {
    return "find";
  }
  // These show what's saved, whatever was changed in the form and never submitted.
  const saved = events.every((event) => isAnswered(event, form.party.guests));
  if (saved && ["summary", "done"].includes(step)) {
    return step;
  }
  const steps = stepsToWalk(form, events);
  if (steps.length === 0) {
    const parts = [...events.map((event) => event.step), "dietary", "songs", "note"];
    return parts.includes(step) ? step : "summary";
  }
  // Nobody gets past an event that still needs an answer.
  const unanswered = events.find((event) => !isAnswered(event, Object.values(form.answers)));
  const reachable = unanswered ? steps.slice(0, steps.indexOf(unanswered.step) + 1) : steps;
  return reachable.includes(step) ? step : reachable.at(-1);
}

// What to send when the form is submitted. Only answers that changed go along, so one saved meanwhile from
// another phone or the admin page isn't undone. A blank note or dietary preference keeps what's saved.
export function changesIn({ party, answers, note }, songs) {
  const someoneComing = party.guests.some((guest) => answers[guest.id].attending);
  return {
    partyId: party.id,
    guests: party.guests.map((guest) => {
      const { attending, dietary, events } = answers[guest.id];
      return {
        id: guest.id,
        ...(attending !== guest.attending && { attending }),
        dietary: attending ? dietary : "",
        events: Object.fromEntries(Object.entries(events).filter(([id, answer]) => answer !== guest.events[id])),
      };
    }),
    ...(someoneComing && songs.join("\n") !== party.songs.join("\n") && { songs }),
    note,
  };
}

export function hasChanges({ guests, songs, note }) {
  return note.trim() !== "" || songs !== undefined || guests.some(({ attending, dietary, events }) =>
    attending !== undefined || dietary.trim() !== "" || Object.keys(events).length > 0);
}
