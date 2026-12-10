import { Fragment, useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { LIMITS, weddingLogin, weddingPost, weddingRequest } from "./api.js";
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
  table: {
    maxWidth: "640px",
  },
  answeredRow: {
    backgroundColor: "action.hover",
    color: "text.secondary",
    fontSize: "0.75rem",
  },
  message: {
    whiteSpace: "pre-line",
  },
  missingParty: {
    display: "grid",
    gridTemplateColumns: "minmax(5rem, 8rem) 1fr auto",
    alignItems: "start",
    gap: "8px",
    width: "100%",
    maxWidth: "520px",
    textAlign: "left",
    "& + &": {
      borderTop: 1,
      borderColor: "divider",
      paddingTop: "16px",
    },
  },
  missingGuest: {
    display: "flex",
    flexDirection: "column",
    paddingTop: "8px",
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
    return "Another party has this name.";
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

function MissingNames({ party, onSaved }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const missing = party.guests.filter((guest) => guest.needsName);
  const named = party.guests.filter((guest) => !guest.needsName).map(guestName);
  const typed = (guest) => (values[guest.id] || "").trim();
  const describe = (guest) => guest.name || "the unnamed guest";

  // Each name is saved on its own, so one that's refused doesn't hold back the rest.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const nextErrors = {};
    let latest = null;
    for (const guest of missing.filter(typed)) {
      const name = guest.name ? guest.name + " " + typed(guest) : typed(guest);
      try {
        const response = await weddingPost("admin/guests/name", { guestId: guest.id, name });
        if (!response.ok) {
          throw new Error(String(response.status));
        }
        latest = (await response.json()).parties;
      } catch (err) {
        nextErrors[guest.id] = renameErrorMessage(err);
      }
    }
    setErrors(nextErrors);
    setBusy(false);
    if (latest) {
      onSaved(latest);
    }
  };

  return (
    <Box component="form" sx={styles.missingParty} onSubmit={handleSubmit}>
      {missing.map((guest, index) => (
        <Fragment key={guest.id}>
          <Box sx={styles.missingGuest}>
            <Typography variant="body1">{guest.name || "Unnamed guest"}</Typography>
            {index === 0 && named.length > 0 ? (
              <Typography variant="caption" color="text.secondary">
                with {listFormat.format(named)}
              </Typography>
            ) : null}
          </Box>
          <TextField
            fullWidth
            size="small"
            label={guest.name ? "Last name" : "Full name"}
            value={values[guest.id] || ""}
            onChange={(event) => setValues({ ...values, [guest.id]: event.target.value })}
            error={Boolean(errors[guest.id])}
            helperText={errors[guest.id]}
            slotProps={{
              htmlInput: {
                maxLength: guest.name ? LIMITS.name - guest.name.length - 1 : LIMITS.name,
                "aria-label": (guest.name ? "Last name for " : "Full name for ") + describe(guest),
              },
            }}
          />
          {index === missing.length - 1 ? (
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              disabled={busy || !missing.some(typed)}
              aria-label={"Save names for " + listFormat.format(missing.map(describe))}
            >
              Save
            </Button>
          ) : (
            <span />
          )}
        </Fragment>
      ))}
    </Box>
  );
}

MissingNames.propTypes = {
  party: partyShape.isRequired,
  onSaved: PropTypes.func.isRequired,
};

function Section({ title, children }) {
  return (
    <>
      <Divider sx={styles.divider} />
      <Box sx={styles.section}>
        <Typography variant="h5" color="secondary">
          {title}
        </Typography>
        {children}
      </Box>
    </>
  );
}

Section.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

function AnswersTable({ parties }) {
  return (
    <Table size="small" sx={styles.table}>
      <TableHead>
        <TableRow>
          <TableCell>Guest</TableCell>
          <TableCell>Attending</TableCell>
          <TableCell>Dietary</TableCell>
        </TableRow>
      </TableHead>
      {parties.map((party) => (
        <TableBody key={party.id}>
          <TableRow>
            <TableCell component="th" scope="rowgroup" colSpan={3} sx={styles.answeredRow}>
              Answered {formatDate(party.updated)}
            </TableCell>
          </TableRow>
          {party.guests.map((guest) => (
            <TableRow key={guest.id}>
              <TableCell component="th" scope="row">
                {guestName(guest)}
              </TableCell>
              <TableCell>
                {guest.attending ? (
                  <Chip size="small" color="success" label="Yes" />
                ) : (
                  <Chip size="small" variant="outlined" label="No" />
                )}
              </TableCell>
              <TableCell>{guest.dietary}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
}

AnswersTable.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
};

function PartyMessages({ parties, field }) {
  return parties
    .filter((party) => party[field])
    .map((party) => (
      <Box key={party.id}>
        <Typography variant="body1" sx={styles.message}>
          {party[field]}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          from {listFormat.format(party.guests.map(guestName))}
        </Typography>
      </Box>
    ));
}

PartyMessages.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  field: PropTypes.oneOf(["song", "note"]).isRequired,
};

function RsvpList({ parties, onPartiesChange, onLogout }) {
  const guests = parties.flatMap((party) => party.guests);
  const missingCount = guests.filter((guest) => guest.needsName).length;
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
          {missingCount > 0 ? (
            <Section title={`Missing names (${missingCount})`}>
              <Typography variant="body2" color="text.secondary">
                Guests can&#39;t find themselves on the RSVP page until they have a last name.
              </Typography>
              {parties
                .filter((party) => party.guests.some((guest) => guest.needsName))
                .map((party) => (
                  <MissingNames key={party.id} party={party} onSaved={onPartiesChange} />
                ))}
            </Section>
          ) : null}
          {responded.length > 0 ? (
            <Section title="Answers, newest first">
              <AnswersTable parties={responded} />
            </Section>
          ) : null}
          {responded.some((party) => party.song) ? (
            <Section title="Song requests">
              <PartyMessages parties={responded} field="song" />
            </Section>
          ) : null}
          {responded.some((party) => party.note) ? (
            <Section title="Notes">
              <PartyMessages parties={responded} field="note" />
            </Section>
          ) : null}
          {waiting.length > 0 ? (
            <Section title="Still waiting on">
              {waiting.map((party) => (
                <Typography key={party.id} variant="body1">
                  <PartyNames party={party} />
                </Typography>
              ))}
            </Section>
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
