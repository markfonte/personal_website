import { startTransition, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate, useOutletContext } from "react-router";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { LIMITS, weddingPost } from "./api.js";
import { throwConfetti, throwRoses } from "./confetti.js";
import { joinNames } from "./guests.js";
import { forgetDraft, loadDraft, saveDraft } from "./rsvpDraft.js";
import { answerTo, askedEvents, askedEventShape, isAnswered, isAnyoneComing } from "./rsvpEvents.js";
import { smoothScrollTo } from "./scroll.js";
import { WeddingPage } from "./Wedding.jsx";
import RsvpStops from "./WeddingRsvpStops.jsx";
import RsvpSummary, { SavedMessage } from "./WeddingRsvpSummary.jsx";
import RsvpThanks from "./WeddingRsvpThanks.jsx";
import { EventCard } from "./WeddingSchedule.jsx";
import SongPicker from "./WeddingSongs.jsx";

const SAVED_HINT = "Already saved, but hidden for privacy. Type here and save to override your previous answer.";

const DIETARY_EXAMPLES = "Allergies, vegetarian, etc.";

const BLANK_FORM = { name: "", party: null, answers: {}, songs: [], songText: "", note: "", noGifts: false };

// Keeps the stops in view above an opened step.
const ABOVE_STEP = "140px";

const option = {
  margin: 0,
  border: 1,
  borderColor: "divider",
  borderRadius: "28px",
  "&:has(:checked)": {
    borderColor: "secondary.main",
    backgroundColor: (theme) => alpha(theme.palette.secondary.main, 0.1),
  },
};

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    maxWidth: "560px",
    margin: "0 auto",
  },
  heading: {
    fontSize: "1.8rem",
    marginBottom: "8px",
    outline: "none",
    scrollMarginTop: ABOVE_STEP,
  },
  event: {
    marginBottom: "24px",
    scrollMarginTop: ABOVE_STEP,
  },
  guests: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  guest: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  dietary: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  choices: {
    gap: "8px",
    width: "100%",
  },
  choice: {
    ...option,
    flex: "1 1 160px",
    padding: "4px 8px 4px 0",
    whiteSpace: "nowrap",
  },
  noGifts: {
    ...option,
    padding: "8px 16px 8px 4px",
    textAlign: "left",
  },
  links: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
  },
  // Opposite edges, so the buttons stay put from step to step.
  buttons: {
    display: "flex",
    justifyContent: "space-between",
    gap: "8px",
  },
  hinted: {
    display: "grid",
    borderRadius: "999px",
  },
};

// The form for an invitation that was looked up, starting from its saved answers.
function formFor(name, found) {
  return {
    ...BLANK_FORM,
    name,
    party: { ...found, guests: found.guests.map((guest) => ({ ...guest, name: guest.name || "Your guest" })) },
    answers: Object.fromEntries(found.guests.map((guest) => [
      guest.id,
      { attending: guest.attending, dietary: "", events: guest.events },
    ])),
    songs: found.songs,
    // Anyone who said yes before has already checked the box.
    noGifts: found.guests.some((guest) => guest.attending),
  };
}

function attendingValue(attending) {
  if (attending === null) {
    return "";
  }
  return attending ? "yes" : "no";
}

// A blank note or dietary preference keeps what's saved, so only typing in one is a change.
function hasChanges(events, guests, answers, note) {
  return note.trim() !== "" || guests.some((guest) => {
    const answer = answers[guest.id];
    return events.some((event) => answerTo(event, answer) !== answerTo(event, guest))
      || (answer.attending && answer.dietary.trim() !== "");
  });
}

// Moves focus to the heading when a step opens, so screen readers announce it, and scrolls to the step's top.
function useOpenedStep(heading, top = heading) {
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    smoothScrollTo(top.current, "nearest");
  }, [heading, top]);
}

function StepHeading({ children }) {
  const ref = useRef(null);
  useOpenedStep(ref);
  return (
    <Typography ref={ref} tabIndex={-1} variant="h4" component="h3" sx={styles.heading}>
      {children}
    </Typography>
  );
}

StepHeading.propTypes = {
  children: PropTypes.node.isRequired,
};

function EventHeading({ event }) {
  const title = useRef(null);
  const card = useRef(null);
  useOpenedStep(title, card);
  return (
    <Box ref={card} sx={styles.event}>
      <EventCard brief event={event} titleRef={title} />
    </Box>
  );
}

EventHeading.propTypes = {
  event: askedEventShape.isRequired,
};

// The hint says why the button is off. Phones can't hover, so tapping the button shows it too.
function SubmitButton({ hint, busy, busyLabel, children }) {
  return (
    <Tooltip title={hint} arrow enterTouchDelay={0} leaveTouchDelay={4000}>
      <Box component="span" {...(hint ? { role: "group", tabIndex: 0 } : {})} sx={styles.hinted}>
        <Button type="submit" variant="contained" color="secondary" disabled={busy || Boolean(hint)}>
          {busy ? busyLabel : children}
        </Button>
      </Box>
    </Tooltip>
  );
}

SubmitButton.propTypes = {
  hint: PropTypes.string.isRequired,
  busy: PropTypes.bool.isRequired,
  busyLabel: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

function GuestChoice({ guest, attending, onChange }) {
  const headingId = "rsvp-guest-" + guest.id;
  return (
    <Box sx={styles.guest}>
      <Typography variant="h6" component="h4" id={headingId}>
        {guest.name}
      </Typography>
      <RadioGroup
        row
        aria-labelledby={headingId}
        value={attendingValue(attending)}
        onChange={(event) => {
          const nowAttending = event.target.value === "yes";
          if (nowAttending) {
            throwConfetti();
          }
          onChange(nowAttending);
        }}
        sx={styles.choices}
      >
        <FormControlLabel value="yes" control={<Radio color="secondary" />} label="Attending" sx={styles.choice} />
        <FormControlLabel value="no" control={<Radio color="secondary" />} label="Not attending" sx={styles.choice} />
      </RadioGroup>
    </Box>
  );
}

GuestChoice.propTypes = {
  guest: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  }).isRequired,
  attending: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
};

// The steps left to walk through. A saved RSVP has none and is updated one part at a time,
// unless someone new is coming and has the other steps to fill in, or an event was added since.
function stepsToWalk({ party, answers }, events) {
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

// The browser's history can lead back to a step that doesn't fit the invitation that's open now.
function fittingStep(form, events, step) {
  if (!form.party || !step || step === "find") {
    return "find";
  }
  const steps = stepsToWalk(form, events);
  if (steps.length === 0) {
    const parts = [...events.map((event) => event.step), "dietary", "songs", "note", "done"];
    return parts.includes(step) ? step : "summary";
  }
  // Nobody gets past an event that still needs an answer.
  const unanswered = events.find((event) => !isAnswered(event, Object.values(form.answers)));
  const reachable = unanswered ? steps.slice(0, steps.indexOf(unanswered.step) + 1) : steps;
  return reachable.includes(step) ? step : reachable.at(-1);
}

export default function WeddingRsvp() {
  const { content } = useOutletContext();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { palette } = useTheme();
  const [kept] = useState(loadDraft);
  const [form, setForm] = useState(kept?.form ?? BLANK_FORM);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onPage = useRef(false);
  const { name, party, answers, songs, songText, note, noGifts } = form;
  const events = party ? askedEvents(content, party) : [];

  // The step is kept in the browser's history, so a phone's back gesture goes back a step instead of leaving.
  // Coming from another page there is none yet, so the RSVP picks up where it was.
  const step = fittingStep(form, events, state?.step ?? loadDraft()?.step);

  useEffect(() => {
    onPage.current = true;
    return () => {
      onPage.current = false;
    };
  }, []);

  useEffect(() => {
    if (!party) {
      forgetDraft();
    } else if (step !== "find") {
      saveDraft({ step, form });
    }
  }, [form, party, step]);

  // Pins this entry to the step it shows. Otherwise the next answer or a later draft could change it.
  useEffect(() => {
    if (step !== (state?.step ?? "find")) {
      navigate(".", { replace: true, state: { step } });
    }
  }, [navigate, state, step]);

  // If the RSVP was changed since it was kept, such as on a partner's phone, starts from that instead,
  // so an old tab never overwrites it. Anything the guest does before the answer arrives wins.
  useEffect(() => {
    if (!kept) {
      return;
    }
    weddingPost("rsvp/find", { name: kept.form.name })
      .then((response) => response.json())
      .then((data) => {
        if (data.party?.id !== kept.form.party.id) {
          return;
        }
        const latest = formFor(kept.form.name, data.party);
        if (JSON.stringify(latest.party) !== JSON.stringify(kept.form.party)) {
          setForm((current) => (current === kept.form ? latest : current));
        }
      })
      // What was kept still works without it.
      .catch(() => {});
  }, [kept]);

  if (!content.rsvpOpen) {
    return (
      <WeddingPage title="RSVP">
        <Typography variant="body1">Coming soon.</Typography>
      </WeddingPage>
    );
  }

  const updateForm = (change) => setForm((current) => ({ ...current, ...change }));
  const goTo = (next) => {
    setError("");
    navigate(".", { state: { step: next, from: step } });
  };

  // A song that was typed but not added still counts.
  const typedSong = songText.trim();
  const allSongs = typedSong && !songs.includes(typedSong) ? [...songs, typedSong] : songs;

  const startOver = () => {
    setForm(BLANK_FORM);
    goTo("find");
  };

  const updateAnswer = (guest, change) => updateForm({
    answers: { ...answers, [guest.id]: { ...answers[guest.id], ...change } },
  });

  const handleFind = (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    weddingPost("rsvp/find", { name })
      .then((response) => {
        if (response.status === 404) {
          throw new Error("not-found");
        }
        if (!response.ok) {
          throw new Error("failed");
        }
        return response.json();
      })
      .then((data) => {
        if (!onPage.current) {
          return;
        }
        const found = formFor(name, data.party);
        setForm(found);
        // So that going back from the first step shows the lookup.
        navigate(".", { replace: true, state: { step: "find" } });
        goTo(stepsToWalk(found, askedEvents(content, found.party))[0] ?? "summary");
      })
      .catch((err) => {
        setError(err.message === "not-found"
          ? "We couldn't find that name. Try it exactly as it's written on your invitation, or reach out to us."
          : "Something went wrong. Try again.");
      })
      .finally(() => setBusy(false));
  };

  if (step === "find") {
    const startedLastName = /\S\s+\S/.test(name);
    return (
      <WeddingPage title="RSVP">
        <Box component="form" sx={styles.form} onSubmit={handleFind}>
          <Typography variant="body1">
            Enter your full name to find your invitation.
          </Typography>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            autoFocus
            label="Full name"
            autoComplete="name"
            value={name}
            onChange={(event) => updateForm({ name: event.target.value })}
          />
          <SubmitButton
            hint={startedLastName ? "" : "Enter your first and last name to continue"}
            busy={busy}
            busyLabel="Searching…"
          >
            Find my invitation
          </SubmitButton>
        </Box>
      </WeddingPage>
    );
  }

  if (step === "done") {
    return (
      <WeddingPage title="RSVP">
        <Box sx={styles.form}>
          <StepHeading key="done">
            {isAnyoneComing(events, party.guests) ? "See you there!" : "We'll miss you!"}
          </StepHeading>
          <RsvpThanks events={events} guests={party.guests} />
          <Divider />
          <Box sx={styles.links}>
            <Button color="secondary" onClick={() => goTo("summary")}>
              Update your RSVP
            </Button>
            <Button color="secondary" onClick={startOver}>
              RSVP for someone else
            </Button>
          </Box>
        </Box>
      </WeddingPage>
    );
  }

  if (step === "summary") {
    return (
      <WeddingPage title="RSVP">
        <Box sx={styles.form}>
          <StepHeading key="summary">Your RSVP</StepHeading>
          {state?.saved ? (
            <SavedMessage>Your changes are saved.</SavedMessage>
          ) : (
            <Typography variant="body1">Update your answers at any time.</Typography>
          )}
          <RsvpSummary
            events={events}
            party={party}
            onUpdate={(part) => {
              // Drops anything left over from an update that was never submitted.
              setForm(formFor(name, party));
              goTo(part);
            }}
          />
          <Box sx={styles.links}>
            <Button color="secondary" onClick={startOver}>
              RSVP for someone else
            </Button>
          </Box>
        </Box>
      </WeddingPage>
    );
  }

  const { guests } = party;
  const attending = guests.filter((guest) => answers[guest.id].attending);
  const event = events.find((entry) => entry.step === step);
  const unanswered = event ? guests.filter((guest) => answerTo(event, answers[guest.id]) === null) : [];
  const steps = stepsToWalk(form, events);
  const walking = steps.length > 0;
  // An update shows its event's stop from the start, so nothing jumps if an answer adds more steps.
  const stops = event && !walking ? [step] : steps;
  const position = steps.indexOf(step);
  const previous = steps[position - 1];
  const next = steps[position + 1];
  const changed = hasChanges(events, guests, answers, note)
    || (attending.length > 0 && allSongs.join("\n") !== party.songs.join("\n"));

  const headings = {
    details: "A few details",
    last: "Almost done",
    dietary: "Dietary preferences",
    songs: "Song requests",
    note: "Note to Ellie & Mark",
  };

  let hint = "";
  if (unanswered.length > 0) {
    hint = guests.length > 1
      ? `Answer for ${joinNames(unanswered)} to continue`
      : "Choose Attending or Not attending to continue";
  } else if (step === "last" && attending.length > 0 && !noGifts) {
    hint = "Check the no-gifts box to continue";
  } else if (!walking && !changed) {
    hint = "Nothing has changed yet";
  }

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    if (next) {
      goTo(next);
      return;
    }
    const notSaved = walking ? "your RSVP wasn't saved" : "your changes weren't saved";
    setError("");
    setBusy(true);
    weddingPost("rsvp", {
      partyId: party.id,
      guests: guests.map((guest) => ({ id: guest.id, ...answers[guest.id] })),
      songs: allSongs,
      note,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(response.status === 400 ? "changed" : "failed");
        }
        return response.json();
      })
      .then((data) => {
        const savedForm = formFor(name, data.party);
        // Someone who has moved on to another page isn't pulled back, but finds it saved when they return.
        // Logging out has already forgotten the draft, so it stays forgotten.
        if (!onPage.current) {
          if (loadDraft()) {
            saveDraft({ step: walking ? "done" : "summary", form: savedForm });
          }
          return;
        }
        // In step with the navigation, so the old step never shows the new answers.
        startTransition(() => setForm(savedForm));
        if (!walking) {
          navigate(".", { replace: true, state: { step: "summary", saved: true } });
          return;
        }
        goTo("done");
        if (isAnyoneComing(events, Object.values(answers))) {
          throwRoses(palette.secondary.main);
        }
      })
      .catch((err) => {
        if (!onPage.current) {
          return;
        }
        if (err.message === "changed") {
          updateForm({ party: null });
          goTo("find");
          setError(`Your invitation was just updated, so ${notSaved}. Look up your name again.`);
        } else {
          setError(`Something went wrong, so ${notSaved}. Try again.`);
        }
      })
      .finally(() => setBusy(false));
  };

  // After coming from another page, the step before this one isn't in the browser's history.
  const goBack = (to) => (state?.from === to ? navigate(-1) : goTo(to));
  let backButton = <Button color="secondary" onClick={startOver}>Not your invitation?</Button>;
  if (previous) {
    backButton = <Button color="secondary" onClick={() => goBack(previous)}>Back</Button>;
  } else if (events.every((entry) => isAnswered(entry, guests))) {
    backButton = <Button color="secondary" onClick={() => goTo("summary")}>Cancel</Button>;
  }

  let submitLabel = walking ? "Submit RSVP" : "Save";
  if (next) {
    submitLabel = "Next";
  }
  // A guest on their own doesn't need to see which field is theirs.
  const named = guests.length > 1;

  return (
    <WeddingPage title="RSVP">
      {stops.length > 0 ? <RsvpStops steps={stops} current={step} events={events} onGoBack={goBack} /> : null}
      {event?.date ? <EventHeading key={step} event={event} /> : null}
      <Box component="form" sx={styles.form} onSubmit={handleSubmit}>
        {event?.date ? null : (
          <div>
            <StepHeading key={step}>{event ? event.title : headings[step]}</StepHeading>
            {step === "details" ? (
              <Typography variant="body1">Skip anything that doesn&#39;t apply.</Typography>
            ) : null}
          </div>
        )}
        {event ? (
          <Box key={step} sx={styles.guests}>
            {guests.map((guest) => (
              <GuestChoice
                key={guest.id}
                guest={guest}
                attending={answerTo(event, answers[guest.id])}
                onChange={(coming) => updateAnswer(guest, event.main
                  ? { attending: coming }
                  : { events: { ...answers[guest.id].events, [event.rsvp]: coming } })}
              />
            ))}
          </Box>
        ) : null}
        {["details", "dietary"].includes(step) ? (
          <Box role="group" aria-label="Dietary preferences" sx={styles.dietary}>
            {step === "details" ? <Typography variant="h6" component="h4">Dietary preferences</Typography> : null}
            {attending.map((guest) => (
              <TextField
                key={guest.id}
                label={named ? guest.name : DIETARY_EXAMPLES}
                placeholder={named ? DIETARY_EXAMPLES : undefined}
                helperText={guest.hasDietary ? SAVED_HINT : null}
                value={answers[guest.id].dietary}
                onChange={(event) => updateAnswer(guest, { dietary: event.target.value })}
                slotProps={{
                  htmlInput: { maxLength: LIMITS.dietary },
                  // Keeps the examples in sight, so a name doesn't look like something already typed.
                  inputLabel: named ? { shrink: true } : {},
                }}
              />
            ))}
          </Box>
        ) : null}
        {step === "details" ? <Divider /> : null}
        {["details", "songs"].includes(step) ? (
          <SongPicker
            withHeading={step === "details"}
            songs={songs}
            text={songText}
            onSongsChange={(value) => updateForm({ songs: value })}
            onTextChange={(value) => updateForm({ songText: value })}
          />
        ) : null}
        {["last", "note"].includes(step) ? (
          <TextField
            multiline
            minRows={3}
            label={step === "note" ? "Your note (optional)" : "Note to Ellie & Mark (optional)"}
            helperText={party.hasNote ? SAVED_HINT : null}
            value={note}
            onChange={(event) => updateForm({ note: event.target.value })}
            slotProps={{ htmlInput: { maxLength: LIMITS.note } }}
          />
        ) : null}
        {step === "last" && attending.length > 0 ? (
          <FormControlLabel
            control={
              <Checkbox
                color="secondary"
                checked={noGifts}
                onChange={(event) => updateForm({ noGifts: event.target.checked })}
                slotProps={{ input: { "aria-required": true } }}
              />
            }
            label={attending.length > 1
              ? "We will NOT bring any gift of monetary value. Ellie and Mark are honored that we would attend at all!"
              : "I will NOT bring any gift of monetary value. Ellie and Mark are honored that I would attend at all!"}
            sx={styles.noGifts}
          />
        ) : null}
        {error ? <Alert severity="error">{error}</Alert> : null}
        <Box sx={styles.buttons}>
          {backButton}
          <SubmitButton hint={hint} busy={busy} busyLabel={walking ? "Submitting…" : "Saving…"}>
            {submitLabel}
          </SubmitButton>
        </Box>
      </Box>
    </WeddingPage>
  );
}
