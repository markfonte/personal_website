import { Fragment, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Alert, Box, Button, Chip, Divider, TextField, Typography } from "@mui/material";
import { weddingLogin, weddingPost, weddingRequest } from "./api.js";
import { PasswordForm, WeddingPage, loginErrorMessage } from "./Wedding.jsx";
import WeddingLoading from "./WeddingLoading.jsx";

const styles = {
  intro: {
    marginBottom: "16px",
  },
  summary: {
    textAlign: "center",
  },
  stats: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: "32px",
    marginBottom: "8px",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  party: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
  },
  guest: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    columnGap: "8px",
  },
  note: {
    whiteSpace: "pre-line",
  },
  missing: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    width: "100%",
    maxWidth: "480px",
  },
  missingRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  divider: {
    marginTop: "24px",
    marginBottom: "24px",
  },
  actions: {
    display: "flex",
    justifyContent: "center",
    marginTop: "24px",
  },
};

const partyShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  responded: PropTypes.bool.isRequired,
  updated: PropTypes.string,
  note: PropTypes.string.isRequired,
  song: PropTypes.string.isRequired,
  guests: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      plusOne: PropTypes.bool.isRequired,
      attending: PropTypes.bool,
      dietary: PropTypes.string.isRequired,
      needsName: PropTypes.bool.isRequired,
    })
  ).isRequired,
});

const listFormat = new Intl.ListFormat("en");

function guestName(guest) {
  return guest.name || "Guest";
}

function PartyNames({ party }) {
  return listFormat.formatToParts(party.guests.map(guestName)).map((part, index) => (
    <Fragment key={index}>{part.type === "element" ? <strong>{part.value}</strong> : part.value}</Fragment>
  ));
}

PartyNames.propTypes = {
  party: partyShape.isRequired,
};

function renameErrorMessage(error) {
  if (error.message === "409") {
    return "Someone in another party already has that name.";
  }
  if (error.message === "400") {
    return "Enter a first and last name.";
  }
  return "Something went wrong. Reload the page and try again.";
}

// SQLite saves times in UTC without saying so, like "2026-12-12 18:04:00".
function formatDate(updated) {
  return new Date(updated.replace(" ", "T") + "Z").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function Stat({ value, label }) {
  return (
    <Box>
      <Typography variant="h4">{value}</Typography>
      <Typography variant="body2">{label}</Typography>
    </Box>
  );
}

Stat.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

function MissingName({ guest, party, onSaved }) {
  const [name, setName] = useState(guest.name ? guest.name + " " : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const others = party.guests.filter((other) => other.id !== guest.id).map(guestName);
  const labelId = "missing-name-" + guest.id;

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    weddingPost("admin/guests/name", { guestId: guest.id, name })
      .then((response) => {
        if (!response.ok) {
          throw new Error(String(response.status));
        }
        return response.json();
      })
      .then((data) => onSaved(data.parties))
      .catch((err) => {
        setError(renameErrorMessage(err));
        setBusy(false);
      });
  };

  return (
    <Box component="form" sx={styles.missing} onSubmit={handleSubmit}>
      <Typography variant="body1" id={labelId}>
        {guest.name || "Unnamed guest"}
        {others.length > 0 ? (
          <Typography component="span" color="text.secondary">
            {" "}
            · with {listFormat.format(others)}
          </Typography>
        ) : null}
      </Typography>
      <Box sx={styles.missingRow}>
        <TextField
          fullWidth
          size="small"
          label="First and last name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 100, "aria-describedby": labelId } }}
        />
        <Button
          type="submit"
          variant="contained"
          color="secondary"
          disabled={busy || !name.trim()}
          aria-describedby={labelId}
        >
          Save
        </Button>
      </Box>
      {error ? <Alert severity="error">{error}</Alert> : null}
    </Box>
  );
}

MissingName.propTypes = {
  guest: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  }).isRequired,
  party: partyShape.isRequired,
  onSaved: PropTypes.func.isRequired,
};

function Response({ party }) {
  return (
    <Box sx={styles.party}>
      {party.guests.map((guest) => (
        <Box key={guest.id} sx={styles.guest}>
          <Typography variant="body1">{guestName(guest)}</Typography>
          {guest.attending ? (
            <Chip size="small" color="success" label="Attending" />
          ) : (
            <Chip size="small" variant="outlined" label="Not attending" />
          )}
          {guest.dietary ? (
            <Typography variant="body2" color="text.secondary">
              Dietary: {guest.dietary}
            </Typography>
          ) : null}
        </Box>
      ))}
      {party.song ? <Typography variant="body2">Song: {party.song}</Typography> : null}
      {party.note ? (
        <Typography variant="body2" sx={styles.note}>
          Note: {party.note}
        </Typography>
      ) : null}
      <Typography variant="caption" color="text.secondary">
        Answered {formatDate(party.updated)}
      </Typography>
    </Box>
  );
}

Response.propTypes = {
  party: partyShape.isRequired,
};

function RsvpList({ parties, onPartiesChange, onLogout }) {
  const guests = parties.flatMap((party) => party.guests);
  const missing = parties.flatMap((party) =>
    party.guests.filter((guest) => guest.needsName).map((guest) => ({ guest, party }))
  );
  const count = (attending) => guests.filter((guest) => guest.attending === attending).length;
  const responded = parties
    .filter((party) => party.responded)
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const waiting = parties.filter((party) => !party.responded);

  return (
    <WeddingPage title="RSVPs">
      {parties.length === 0 ? (
        <Typography variant="body1">The guest list isn&#39;t on the server yet.</Typography>
      ) : (
        <>
          <Box sx={styles.summary}>
            <Box sx={styles.stats}>
              <Stat value={count(true)} label="attending" />
              <Stat value={count(false)} label="not attending" />
              <Stat value={count(null)} label="no answer yet" />
            </Box>
            <Typography variant="body2" color="text.secondary">
              {responded.length} of {parties.length} parties have answered
            </Typography>
          </Box>
          {missing.length > 0 ? (
            <>
              <Divider sx={styles.divider} />
              <Box sx={styles.section}>
                <Typography variant="h5" color="secondary">
                  Missing names
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  These guests can&#39;t find themselves on the RSVP page until they have a first and last name.
                </Typography>
                {missing.map(({ guest, party }) => (
                  <MissingName key={guest.id} guest={guest} party={party} onSaved={onPartiesChange} />
                ))}
              </Box>
            </>
          ) : null}
          {responded.length > 0 ? (
            <>
              <Divider sx={styles.divider} />
              <Box sx={styles.section}>
                <Typography variant="h5" color="secondary">
                  Answers, newest first
                </Typography>
                {responded.map((party) => (
                  <Response key={party.id} party={party} />
                ))}
              </Box>
            </>
          ) : null}
          {waiting.length > 0 ? (
            <>
              <Divider sx={styles.divider} />
              <Box sx={styles.section}>
                <Typography variant="h5" color="secondary">
                  Still waiting on
                </Typography>
                {waiting.map((party) => (
                  <Typography key={party.id} variant="body1">
                    <PartyNames party={party} />
                  </Typography>
                ))}
              </Box>
            </>
          ) : null}
        </>
      )}
      <Box sx={styles.actions}>
        <Button color="secondary" onClick={onLogout}>
          Log out
        </Button>
      </Box>
    </WeddingPage>
  );
}

RsvpList.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  onPartiesChange: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default function WeddingAdmin() {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [parties, setParties] = useState(null);

  useEffect(() => {
    document.title = "RSVPs | Ellie & Mark";

    const abortController = new window.AbortController();
    weddingRequest("admin/rsvps", {
      method: "get",
      signal: abortController.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("unauthorized");
        }
        return response.json();
      })
      .then((data) => {
        setParties(data.parties);
        setStatus("authed");
      })
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setStatus("login");
      });

    return () => abortController.abort();
  }, []);

  const handleLogin = (password) => {
    setError("");
    setStatus("submitting");
    weddingLogin("admin/login", password)
      .then((data) => {
        setParties(data.parties);
        setStatus("authed");
      })
      .catch((err) => {
        setError(loginErrorMessage(err));
        setStatus("login");
      });
  };

  const handleLogout = () => {
    weddingPost("admin/logout", {})
      .then((response) => {
        if (response.ok) {
          setParties(null);
          setStatus("login");
        }
      })
      .catch(() => {});
  };

  if (status === "loading") {
    return <WeddingLoading />;
  }

  if (status === "authed" && parties) {
    return <RsvpList parties={parties} onPartiesChange={setParties} onLogout={handleLogout} />;
  }

  return (
    <WeddingPage title="RSVPs">
      <Typography variant="body1" sx={styles.intro}>
        This page is just for Ellie and Mark. Enter the admin password to see everyone&#39;s answers.
      </Typography>
      <PasswordForm
        username="Wedding admin"
        submitting={status === "submitting"}
        error={error}
        onSubmit={handleLogin}
      />
    </WeddingPage>
  );
}
