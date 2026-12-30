import { useState } from "react";
import PropTypes from "prop-types";
import { useOutletContext } from "react-router";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grow,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import { LIMITS, weddingPhotoUrl, weddingPost } from "./api.js";
import { throwConfetti } from "./confetti.js";
import { joinNames } from "./guests.js";
import { WeddingPage } from "./Wedding.jsx";
import SongPicker from "./WeddingSongs.jsx";

const SAVED_HINT = "Already saved, but hidden to keep it private. Type here to replace it.";

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  guest: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  choices: {
    justifyContent: "center",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
  },
  thanks: {
    textAlign: "left",
  },
  thanksPhoto: {
    alignSelf: "center",
    maxWidth: "100%",
    maxHeight: "400px",
    borderRadius: "4px",
  },
};

function attendingValue(attending) {
  if (attending === null) {
    return "";
  }
  return attending ? "yes" : "no";
}

// Says what's left to fill in, or returns nothing once the RSVP can be submitted.
function missingStep(guests, answers, noGifts) {
  if (guests.some((guest) => answers[guest.id].attending === null)) {
    return "Choose Attending or Not attending for each guest.";
  }
  if (guests.some((guest) => answers[guest.id].attending) && !noGifts) {
    return "Tick the no-gifts box to submit your RSVP.";
  }
  return "";
}

// A blank note or dietary needs keeps what's saved, so only typing in one is a change.
function hasChanges(guests, answers, note) {
  return note.trim() !== "" || guests.some((guest) => {
    const { attending, dietary } = answers[guest.id];
    return attending !== guest.attending || (attending && dietary.trim() !== "");
  });
}

function GuestAnswer({ guest, answer, autoFocus, onChange }) {
  const headingId = "rsvp-guest-" + guest.id;
  return (
    <Box sx={styles.guest}>
      <Typography variant="h6" component="h3" id={headingId}>
        {guest.name || "Your guest"}
      </Typography>
      <RadioGroup
        row
        aria-labelledby={headingId}
        value={attendingValue(answer.attending)}
        onChange={(event) => {
          const attending = event.target.value === "yes";
          if (attending) {
            throwConfetti();
          }
          onChange({ attending });
        }}
        sx={styles.choices}
      >
        <FormControlLabel
          value="yes"
          control={<Radio color="secondary" autoFocus={autoFocus} />}
          label="Attending"
        />
        <FormControlLabel value="no" control={<Radio color="secondary" />} label="Not attending" />
      </RadioGroup>
      {answer.attending ? (
        <TextField
          fullWidth
          label="Dietary needs (optional)"
          helperText={guest.hasDietary ? SAVED_HINT : null}
          value={answer.dietary}
          onChange={(event) => onChange({ dietary: event.target.value })}
          slotProps={{ htmlInput: { maxLength: LIMITS.dietary } }}
        />
      ) : null}
    </Box>
  );
}

GuestAnswer.propTypes = {
  guest: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    hasDietary: PropTypes.bool.isRequired,
  }).isRequired,
  answer: PropTypes.shape({
    attending: PropTypes.bool,
    dietary: PropTypes.string.isRequired,
  }).isRequired,
  autoFocus: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default function WeddingRsvp() {
  const { content } = useOutletContext();
  const [step, setStep] = useState("find");
  const [name, setName] = useState("");
  const [party, setParty] = useState(null);
  const [answers, setAnswers] = useState({});
  const [songs, setSongs] = useState([]);
  const [songText, setSongText] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [thanksPhoto, setThanksPhoto] = useState(null);
  const [noGifts, setNoGifts] = useState(false);

  if (!content.rsvpOpen) {
    return (
      <WeddingPage title="RSVP">
        <Typography variant="body1">Coming soon.</Typography>
      </WeddingPage>
    );
  }

  // A song that was typed but not added still counts.
  const typedSong = songText.trim();
  const allSongs = typedSong && !songs.includes(typedSong) ? [...songs, typedSong] : songs;

  const startOver = () => {
    setStep("find");
    setName("");
    setParty(null);
    setError("");
  };

  const openParty = (found) => {
    setParty(found);
    setAnswers(Object.fromEntries(found.guests.map((guest) => [
      guest.id,
      { attending: guest.attending, dietary: "" },
    ])));
    setSongs(found.songs);
    setSongText("");
    setNote("");
    // Anyone who said yes before has already ticked the box.
    setNoGifts(found.guests.some((guest) => guest.attending));
  };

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
        openParty(data.party);
        setStep("form");
      })
      .catch((err) => {
        setError(err.message === "not-found"
          ? "We couldn't find that name. Try it exactly as it's written on your invitation, or reach out to us."
          : "Something went wrong. Try again.");
      })
      .finally(() => setBusy(false));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSongs(allSongs);
    setSongText("");
    setError("");
    setBusy(true);
    weddingPost("rsvp", {
      partyId: party.id,
      guests: party.guests.map((guest) => ({ id: guest.id, ...answers[guest.id] })),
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
        const photos = Array.isArray(content.photos) ? content.photos : [];
        setThanksPhoto(photos[Math.floor(Math.random() * photos.length)] || null);
        openParty(data.party);
        setStep("done");
      })
      .catch((err) => setError(err.message === "changed"
        ? "Your invitation was just updated, so your RSVP wasn't saved. Choose \"Not you?\" and look up your name again."
        : "Something went wrong, so your RSVP wasn't saved. Try again."))
      .finally(() => setBusy(false));
  };

  if (step === "done") {
    const listNames = (attending) => joinNames(party.guests
      .filter((guest) => guest.attending === attending)
      .map((guest) => ({ name: guest.name || "Your guest" })));
    const coming = listNames(true);
    const notComing = listNames(false);
    return (
      <WeddingPage title="RSVP">
        <Box sx={styles.form}>
          <Alert severity="success" sx={styles.thanks}>
            Thank you! Your RSVP is saved.
            {coming ? <Box>Attending: {coming}</Box> : null}
            {notComing ? <Box>Not attending: {notComing}</Box> : null}
          </Alert>
          {thanksPhoto ? (
            <Grow in>
              <Box
                component="img"
                src={weddingPhotoUrl(thanksPhoto.file)}
                alt={thanksPhoto.caption || "Ellie and Mark"}
                sx={styles.thanksPhoto}
              />
            </Grow>
          ) : null}
          <Box sx={styles.actions}>
            <Button autoFocus variant="outlined" color="secondary" onClick={() => setStep("form")}>
              Change your RSVP
            </Button>
            <Button color="secondary" onClick={startOver}>
              RSVP for someone else
            </Button>
          </Box>
        </Box>
      </WeddingPage>
    );
  }

  if (step === "form") {
    const anyoneAttending = party.guests.some((guest) => answers[guest.id].attending);
    const changed = hasChanges(party.guests, answers, note)
      || (anyoneAttending && allSongs.join("\n") !== party.songs.join("\n"));
    const missing = missingStep(party.guests, answers, noGifts)
      || (changed ? "" : "Change an answer to re-submit your RSVP.");
    return (
      <WeddingPage title="RSVP">
        <Box component="form" sx={styles.form} onSubmit={handleSubmit}>
          {party.responded ? (
            <Alert severity="info">You already RSVPed. Update your answers below and re-submit at any time.</Alert>
          ) : null}
          {party.guests.map((guest, index) => (
            <GuestAnswer
              key={guest.id}
              guest={guest}
              answer={answers[guest.id]}
              autoFocus={index === 0}
              onChange={(change) => setAnswers({
                ...answers,
                [guest.id]: { ...answers[guest.id], ...change },
              })}
            />
          ))}
          <Divider />
          {anyoneAttending ? (
            <>
              <SongPicker songs={songs} text={songText} onSongsChange={setSongs} onTextChange={setSongText} />
              <Divider />
            </>
          ) : null}
          <TextField
            multiline
            minRows={3}
            label="Note to Ellie & Mark (optional)"
            helperText={party.hasNote ? SAVED_HINT : null}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            slotProps={{ htmlInput: { maxLength: LIMITS.note } }}
          />
          {anyoneAttending ? (
            <FormControlLabel
              control={
                <Checkbox
                  color="secondary"
                  checked={noGifts}
                  onChange={(event) => setNoGifts(event.target.checked)}
                  slotProps={{ input: { "aria-required": true } }}
                />
              }
              label="I will NOT bring any gift of monetary value. Ellie and Mark are honored that I would attend at all!"
            />
          ) : null}
          {error ? <Alert severity="error">{error}</Alert> : null}
          {missing ? (
            <Typography variant="body2" color="text.secondary" aria-live="polite">
              {missing}
            </Typography>
          ) : null}
          <Box sx={styles.actions}>
            <Button color="secondary" onClick={startOver}>
              Not you?
            </Button>
            <Button type="submit" variant="contained" color="secondary" disabled={busy || Boolean(missing)}>
              {party.responded ? "Re-submit RSVP" : "Submit RSVP"}
            </Button>
          </Box>
        </Box>
      </WeddingPage>
    );
  }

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
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit" variant="contained" color="secondary" disabled={busy || !name.trim()}>
          Find my invitation
        </Button>
      </Box>
    </WeddingPage>
  );
}
