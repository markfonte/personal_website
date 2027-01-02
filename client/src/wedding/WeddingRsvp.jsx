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
import { useTheme } from "@mui/material/styles";
import TapVibration from "../shared/TapVibration.jsx";
import { smoothScrollTo } from "../shared/util/scroll.js";
import { vibrate } from "../shared/util/vibrate.js";
import { LIMITS, readResponse, weddingPost } from "./api.js";
import ChangeLater from "./ChangeLater.jsx";
import { throwConfetti, throwRoses } from "./confetti.js";
import Greeting from "./Greeting.jsx";
import { joinNames } from "./guests.js";
import { forgetDraft, loadDraft, saveDraft } from "./rsvpDraft.js";
import { answerTo, askedEvents, askedEventShape, isAnswered, isAnyoneComing } from "./rsvpEvents.js";
import { BLANK_FORM, changesIn, draftToOpen, fittingStep, formFor, hasChanges, stepsToWalk } from "./rsvpSteps.js";
import { plainSong } from "./songLinks.js";
import { tint } from "./styles.js";
import WeddingPage from "./WeddingPage.jsx";
import RoseGame from "./WeddingRoses.jsx";
import RsvpStops from "./WeddingRsvpStops.jsx";
import RsvpSummary, { SavedMessage } from "./WeddingRsvpSummary.jsx";
import RsvpThanks from "./WeddingRsvpThanks.jsx";
import { EventCard } from "./WeddingSchedule.jsx";
import SongPicker from "./WeddingSongs.jsx";

const SAVED_HINT = "Already saved, but hidden for privacy. Anything you type here will replace it.";

const DIETARY_EXAMPLES = "Allergies, vegetarian, etc.";

const FIND_ERRORS = {
  "not-found": "We couldn't find that name. Try your first and last name, or reach out to us.",
  unauthorized: "You've been logged out. Reload the page and log in again.",
};

const CHEER = [30, 60, 30, 60, 30, 60, 150];

// Keeps the stops in view above an opened step.
const ABOVE_STEP = "120px";

const option = {
  position: "relative",
  margin: 0,
  border: 1,
  borderColor: "divider",
  borderRadius: "28px",
  "&:has(:checked)": {
    borderColor: "secondary.main",
    backgroundColor: tint(0.1),
  },
};

const styles = {
  greeting: {
    marginBottom: "28px",
  },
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
    // Keeps the first guest's buttons in view below the card, instead of the stops when both don't fit.
    scrollMarginBottom: "164px",
    "@media (max-height: 659px)": { scrollMarginTop: "8px" },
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
    gap: "8px",
    "& > :last-child": { marginLeft: "auto" },
  },
  hinted: {
    display: "grid",
    borderRadius: "999px",
  },
};

function attendingValue(attending) {
  if (attending === null) {
    return "";
  }
  return attending ? "yes" : "no";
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
        <FormControlLabel
          value="yes"
          control={<Radio color="secondary" />}
          label={<>Attending<TapVibration /></>}
          sx={styles.choice}
        />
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

// The form to open with, or null to start by asking for a name.
function openForm(remembered, historyStep) {
  const draft = historyStep ? loadDraft() : draftToOpen(loadDraft(), remembered);
  if (draft) {
    return draft.form;
  }
  // Otherwise the step of a draft that was passed over would be used for this form.
  forgetDraft();
  return remembered && historyStep !== "find" ? formFor(remembered.name, remembered.party) : null;
}

export default function WeddingRsvp() {
  const { content, guest: remembered, setGuest: setRemembered, forgetGuest } = useOutletContext();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { palette } = useTheme();
  const [opened] = useState(() => openForm(remembered, state?.step));
  const [form, setForm] = useState(opened ?? BLANK_FORM);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const onPage = useRef(false);
  const { name, party, answers, songs, songText, note, noGifts } = form;
  const events = party ? askedEvents(content, party) : [];

  // The step is kept in the browser's history, so a phone's back gesture goes back a step instead of leaving.
  // Coming from another page there is none yet, so the RSVP picks up where it was. A remembered guest starts
  // at what's saved, or at the first question without an answer.
  const step = fittingStep(form, events, state?.step ?? loadDraft()?.step ?? (opened ? "summary" : "find"));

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

  // If the RSVP was changed since it was loaded, such as on a partner's phone, starts from that instead.
  // Anything the guest does before the answer arrives wins.
  useEffect(() => {
    if (!opened) {
      return;
    }
    weddingPost("rsvp/find", { name: opened.name })
      .then((response) => response.json())
      .then((data) => {
        if (data.party?.id !== opened.party.id) {
          return;
        }
        const latest = formFor(opened.name, data.party);
        if (JSON.stringify(latest.party) !== JSON.stringify(opened.party)) {
          setForm((current) => (current === opened ? latest : current));
        }
      })
      // What was loaded still works without it.
      .catch(() => {});
  }, [opened]);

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
    setJustSaved(false);
    navigate(".", { state: { step: next, from: step } });
  };

  // A song that was typed but not added still counts.
  const typedSong = plainSong(songText.trim());
  const allSongs = typedSong && !songs.includes(typedSong) ? [...songs, typedSong] : songs;

  // Drops anything left over from an update that was never submitted.
  const discardChanges = () => setForm(formFor(name, party));

  const startOver = () => {
    setForm(BLANK_FORM);
    goTo("find");
  };

  // Someone else's invitation doesn't change who is remembered.
  const isRemembered = Boolean(party) && party.id === remembered?.party.id;
  const notMe = () => {
    forgetGuest().then((forgotten) => {
      if (forgotten && onPage.current) {
        startOver();
      }
    });
  };

  const updateAnswer = (guest, change) => updateForm({
    answers: { ...answers, [guest.id]: { ...answers[guest.id], ...change } },
  });

  const handleFind = (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    weddingPost("rsvp/find", { name, remember: true })
      .then(readResponse)
      .then((data) => {
        setRemembered(data.guest);
        if (!onPage.current) {
          return;
        }
        const found = formFor(name, data.party);
        setForm(found);
        // So that going back from the first step shows the lookup.
        navigate(".", { replace: true, state: { step: "find" } });
        goTo(stepsToWalk(found, askedEvents(content, found.party))[0] ?? "summary");
      })
      .catch((err) => setError(FIND_ERRORS[err.message] || "Something went wrong. Try again."))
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
          <ChangeLater />
        </Box>
      </WeddingPage>
    );
  }

  const greeting = isRemembered ? (
    <Greeting onNotMe={notMe} sx={styles.greeting}>Hi, {remembered.name}!</Greeting>
  ) : null;

  if (step === "done") {
    return (
      <WeddingPage title="RSVP" below={<RoseGame />}>
        {greeting}
        <Box sx={styles.form}>
          <StepHeading key="done">
            {isAnyoneComing(events, party.guests) ? "See you there!" : "We'll miss you!"}
          </StepHeading>
          <RsvpThanks events={events} guests={party.guests} onUpdate={() => goTo("summary")} />
          <Divider />
          <Box sx={styles.links}>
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
      <WeddingPage title="RSVP" below={<RoseGame />}>
        {greeting}
        <Box sx={styles.form}>
          <StepHeading key="summary">Your RSVP</StepHeading>
          {justSaved ? (
            <SavedMessage>Your changes are saved.</SavedMessage>
          ) : (
            <Typography variant="body1">You can come back to update your answers at any time.</Typography>
          )}
          <RsvpSummary
            events={events}
            party={party}
            onUpdate={(part) => {
              discardChanges();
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
  const askNoGifts = step === "last" && attending.length > 0 && !party.skipNoGifts;
  const event = events.find((entry) => entry.step === step);
  const unanswered = event ? guests.filter((guest) => answerTo(event, answers[guest.id]) === null) : [];
  const steps = stepsToWalk(form, events);
  const walking = steps.length > 0;
  // An update shows its event's stop from the start, so nothing jumps if an answer adds more steps.
  const stops = event && !walking ? [step] : steps;
  const position = steps.indexOf(step);
  const previous = steps[position - 1];
  const next = steps[position + 1];
  const changes = changesIn(form, allSongs);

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
  } else if (askNoGifts && !noGifts) {
    hint = "Check the no-gifts box to continue";
  } else if (!walking && !hasChanges(changes)) {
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
    weddingPost("rsvp", changes)
      .then(readResponse)
      .then((data) => {
        const savedForm = formFor(name, data.party);
        setRemembered((current) => (current?.party.id === data.party.id ? { ...current, party: data.party } : current));
        // Someone who has moved on to another page isn't pulled back, but finds it saved when they return.
        // If "Not you?" has already forgotten the draft, it stays forgotten.
        if (!onPage.current) {
          if (loadDraft()) {
            saveDraft({ step: walking ? "done" : "summary", form: savedForm });
          }
          return;
        }
        // In step with the navigation, so the old step never shows the new answers.
        startTransition(() => {
          setForm(savedForm);
          setJustSaved(!walking);
        });
        if (!walking) {
          navigate(".", { replace: true, state: { step: "summary" } });
          return;
        }
        goTo("done");
        if (isAnyoneComing(events, Object.values(answers))) {
          throwRoses(palette.secondary.main);
          vibrate(CHEER);
        }
      })
      .catch((err) => {
        if (!onPage.current) {
          return;
        }
        if (err.message === "invalid") {
          updateForm({ party: null });
          goTo("find");
          setError(`Your invitation was just updated, so ${notSaved}. Look up your name again.`);
        } else if (err.message === "unauthorized") {
          setError(`You've been logged out, so ${notSaved}. Reload the page and log in again. Your answers will still be here.`);
        } else {
          setError(`Something went wrong, so ${notSaved}. Try again.`);
        }
      })
      .finally(() => setBusy(false));
  };

  // After coming from another page, the step before this one isn't in the browser's history.
  const goBack = (to) => (state?.from === to ? navigate(-1) : goTo(to));
  // A remembered guest has "Not you?" at the top instead.
  let backButton = isRemembered ? null : <Button color="secondary" onClick={startOver}>Not your invitation?</Button>;
  if (previous) {
    backButton = <Button color="secondary" onClick={() => goBack(previous)}>Back</Button>;
  } else if (events.every((entry) => isAnswered(entry, guests))) {
    const cancel = () => {
      discardChanges();
      goTo("summary");
    };
    backButton = <Button color="secondary" onClick={cancel}>Cancel</Button>;
  }

  let submitLabel = walking ? "Submit RSVP" : "Save";
  if (next) {
    submitLabel = "Next";
  }
  // A guest on their own doesn't need to see which field is theirs.
  const named = guests.length > 1;

  return (
    <WeddingPage title="RSVP">
      {greeting}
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
        {event && walking ? <ChangeLater /> : null}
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
        {askNoGifts ? (
          <FormControlLabel
            control={
              <Checkbox
                color="secondary"
                checked={noGifts}
                onChange={(event) => updateForm({ noGifts: event.target.checked })}
                slotProps={{ input: { "aria-required": true } }}
              />
            }
            label={
              <>
                {attending.length > 1
                  ? "We will NOT bring any gift of monetary value. Ellie and Mark are honored that we would attend at all!"
                  : "I will NOT bring any gift of monetary value. Ellie and Mark are honored that I would attend at all!"}
                <TapVibration />
              </>
            }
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
        {step === "last" ? <ChangeLater /> : null}
      </Box>
    </WeddingPage>
  );
}
