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
import { smoothScrollTo } from "./scroll.js";
import { WeddingPage } from "./Wedding.jsx";
import RsvpSummary, { SavedMessage } from "./WeddingRsvpSummary.jsx";
import RsvpThanks from "./WeddingRsvpThanks.jsx";
import SongPicker from "./WeddingSongs.jsx";

const SAVED_HINT = "Already saved, but hidden for privacy. Type here and save to override your previous answer.";

const DIETARY_EXAMPLES = "Allergies, vegetarian, etc.";

const BLANK_FORM = { name: "", party: null, answers: {}, songs: [], songText: "", note: "", noGifts: false };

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
    // Keeps the page's title and the step number in view above it.
    scrollMarginTop: "140px",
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
      { attending: guest.attending, dietary: "" },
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
function hasChanges(guests, answers, note) {
  return note.trim() !== "" || guests.some((guest) => {
    const { attending, dietary } = answers[guest.id];
    return attending !== guest.attending || (attending && dietary.trim() !== "");
  });
}

// Takes focus when a step opens, so screen readers announce it and it's on screen.
function StepHeading({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.focus({ preventScroll: true });
    smoothScrollTo(ref.current, "nearest");
  }, []);
  return (
    <Typography ref={ref} tabIndex={-1} variant="h4" component="h3" sx={styles.heading}>
      {children}
    </Typography>
  );
}

StepHeading.propTypes = {
  children: PropTypes.node.isRequired,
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
          onChange({ attending: nowAttending });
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

// The server also counts a party as answered when only some of its guests are.
function isComplete(party) {
  return party.guests.every((guest) => guest.attending !== null);
}

// The steps left to walk through. A saved RSVP has none and is updated one part at a time,
// unless someone new is coming and has the other steps to fill in.
function stepsToWalk({ party, answers }) {
  if (isComplete(party) && !party.guests.some((guest) => answers[guest.id].attending && !guest.attending)) {
    return [];
  }
  const nobodyComing = party.guests.every((guest) => answers[guest.id].attending === false);
  return nobodyComing ? ["guests", "last"] : ["guests", "details", "last"];
}

// The browser's history can lead back to a step that doesn't fit the invitation that's open now.
function fittingStep(form, step) {
  const { party, answers } = form;
  if (!party || !step || step === "find") {
    return "find";
  }
  if (["summary", "done"].includes(step)) {
    return isComplete(party) ? step : "guests";
  }
  const steps = stepsToWalk(form);
  if (steps.length === 0) {
    return ["details", "last"].includes(step) ? "summary" : step;
  }
  const unanswered = party.guests.some((guest) => answers[guest.id].attending === null);
  return unanswered || !steps.includes(step) ? "guests" : step;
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

  // The step is kept in the browser's history, so a phone's back gesture goes back a step instead of leaving.
  // Coming from another page there is none yet, so the RSVP picks up where it was.
  const step = fittingStep(form, state?.step ?? loadDraft()?.step);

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

  // Pins this entry to its step, because the draft moves on to later ones.
  useEffect(() => {
    if (step !== "find" && !state?.step) {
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
        setForm(formFor(name, data.party));
        // So that going back from the first step shows the lookup.
        navigate(".", { replace: true, state: { step: "find" } });
        goTo(isComplete(data.party) ? "summary" : "guests");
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
    const anyoneAttending = party.guests.some((guest) => guest.attending);
    return (
      <WeddingPage title="RSVP">
        <Box sx={styles.form}>
          <StepHeading key="done">{anyoneAttending ? "See you there!" : "We'll miss you!"}</StepHeading>
          <RsvpThanks guests={party.guests} />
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
  const unanswered = guests.filter((guest) => answers[guest.id].attending === null);
  const steps = stepsToWalk(form);
  const walking = steps.length > 0;
  const position = steps.indexOf(step);
  const previous = steps[position - 1];
  const next = steps[position + 1];
  const changed = hasChanges(guests, answers, note)
    || (attending.length > 0 && allSongs.join("\n") !== party.songs.join("\n"));

  const headings = {
    guests: guests.length > 1 ? "Who's coming?" : "Will you be there?",
    details: "A few details",
    last: "Almost done",
    dietary: "Dietary preferences",
    songs: "Song requests",
    note: "Note to Ellie & Mark",
  };

  let hint = "";
  if (step === "guests" && unanswered.length > 0) {
    hint = guests.length > 1
      ? `Answer for ${joinNames(unanswered)} to continue`
      : "Choose Attending or Not attending to continue";
  } else if (step === "last" && attending.length > 0 && !noGifts) {
    hint = "Check the no-gifts box to continue";
  } else if (!walking && !changed) {
    hint = "Nothing has changed yet";
  }

  const handleSubmit = (event) => {
    event.preventDefault();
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
        if (attending.length > 0) {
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

  let backButton = <Button color="secondary" onClick={startOver}>Not your invitation?</Button>;
  if (previous) {
    // After coming from another page, the step before this one isn't in the browser's history.
    const goBack = () => (state?.from === previous ? navigate(-1) : goTo(previous));
    backButton = <Button color="secondary" onClick={goBack}>Back</Button>;
  } else if (isComplete(party)) {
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
      <Box component="form" sx={styles.form} onSubmit={handleSubmit}>
        <div>
          {walking ? (
            <Typography variant="body2" color="text.secondary">
              Step {position + 1} of {steps.length}
            </Typography>
          ) : null}
          <StepHeading key={step}>{headings[step]}</StepHeading>
          {step === "details" ? (
            <Typography variant="body1">Skip anything that doesn&#39;t apply.</Typography>
          ) : null}
        </div>
        {step === "guests" ? (
          <Box sx={styles.guests}>
            {guests.map((guest) => (
              <GuestChoice
                key={guest.id}
                guest={guest}
                attending={answers[guest.id].attending}
                onChange={(change) => updateAnswer(guest, change)}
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
