import { useState } from "react";
import PropTypes from "prop-types";
import { Alert, Autocomplete, Box, Button, IconButton, MenuItem, TextField, Typography } from "@mui/material";
import { Close } from "@mui/icons-material";
import { LIMITS, changeGuests } from "./api.js";
import { answers, guestName, guestShape, joinNames, partyShape, splitNames } from "./guests.js";

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%",
    padding: "16px",
    borderRadius: "6px",
    backgroundColor: "action.hover",
    textAlign: "left",
  },
  fields: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
    alignItems: "start",
    gap: "16px",
    flexGrow: 1,
  },
  newGuest: {
    display: "flex",
    alignItems: "flex-start",
    gap: "4px",
    "& + &": {
      borderTop: 1,
      borderColor: "divider",
      paddingTop: "16px",
    },
  },
  buttons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  endButtons: {
    display: "flex",
    gap: "8px",
    marginLeft: "auto",
  },
};

export function useGuestChange(onSaved) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = (action, body, message) => {
    setBusy(true);
    setError("");
    changeGuests(action, body)
      .then((parties) => onSaved(parties, message))
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false));
  };

  return { busy, error, send };
}

function GuestForm({ label, error, startButton, buttons, onSubmit, children }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <Box component="form" aria-label={label} sx={styles.form} onSubmit={handleSubmit}>
      {children}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box sx={styles.buttons}>
        {startButton}
        <Box sx={styles.endButtons}>{buttons}</Box>
      </Box>
    </Box>
  );
}

GuestForm.propTypes = {
  label: PropTypes.string.isRequired,
  error: PropTypes.string.isRequired,
  startButton: PropTypes.node,
  buttons: PropTypes.node.isRequired,
  onSubmit: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

function PartyPicker({ parties, newPartyLabel, value, onChange }) {
  const options = parties.map((party) => ({ id: party.id, label: joinNames(party.guests) }));
  if (newPartyLabel) {
    options.unshift({ id: null, label: newPartyLabel });
  }
  return (
    <Autocomplete
      disableClearable
      size="small"
      options={options}
      getOptionKey={(option) => option.id || "new"}
      value={options.find((option) => option.id === value) || null}
      onChange={(event, option) => onChange(option.id)}
      renderInput={(params) => <TextField {...params} label="Party" />}
    />
  );
}

PartyPicker.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  newPartyLabel: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

function GuestFields({ fields, onChange, children }) {
  return (
    <Box sx={styles.fields}>
      <TextField
        autoFocus
        size="small"
        label="Full name, nicknames"
        helperText="Add nicknames after a comma. Guests can RSVP under any of these names."
        value={fields.names}
        onChange={(event) => onChange({ names: event.target.value })}
      />
      {children}
      <TextField
        select
        size="small"
        label="RSVP"
        value={answers.find((answer) => answer.attending === fields.attending).key}
        onChange={(event) => onChange({ attending: answers.find((answer) => answer.key === event.target.value).attending })}
      >
        {answers.map((answer) => (
          <MenuItem key={answer.key} value={answer.key}>
            {answer.label}
          </MenuItem>
        ))}
      </TextField>
      {fields.attending ? (
        <TextField
          size="small"
          label="Dietary needs"
          value={fields.dietary}
          onChange={(event) => onChange({ dietary: event.target.value })}
          slotProps={{ htmlInput: { maxLength: LIMITS.dietary } }}
        />
      ) : null}
    </Box>
  );
}

GuestFields.propTypes = {
  fields: PropTypes.shape({
    names: PropTypes.string.isRequired,
    attending: PropTypes.bool,
    dietary: PropTypes.string.isRequired,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  children: PropTypes.node,
};

const newGuest = { key: 0, names: "", attending: null, dietary: "" };

export function AddGuestsForm({ parties, onSaved, onClose }) {
  const [partyId, setPartyId] = useState(null);
  const [guests, setGuests] = useState([newGuest]);
  const { busy, error, send } = useGuestChange(onSaved);
  const complete = guests.every((guest) => splitNames(guest.names).name);

  const handleSubmit = () => {
    const added = guests.map(({ names, attending, dietary }) => ({
      ...splitNames(names),
      attending,
      ...(attending && { dietary }),
    }));
    send("add", { partyId, guests: added }, added.length === 1 ? "Guest added" : `${added.length} guests added`);
  };

  return (
    <GuestForm
      label="Add guests"
      error={error}
      onSubmit={handleSubmit}
      startButton={guests.length < LIMITS.list ? (
        <Button
          color="secondary"
          onClick={() => setGuests([...guests, { ...newGuest, key: guests.at(-1).key + 1 }])}
        >
          Another guest
        </Button>
      ) : null}
      buttons={
        <>
          <Button color="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="secondary" disabled={busy || !complete}>
            Add
          </Button>
        </>
      }
    >
      {guests.map((guest, index) => (
        <Box key={guest.key} sx={styles.newGuest}>
          <GuestFields
            fields={guest}
            onChange={(change) => setGuests(guests.map((other) => (other === guest ? { ...guest, ...change } : other)))}
          >
            {index === 0 ? (
              <PartyPicker parties={parties} newPartyLabel="New party" value={partyId} onChange={setPartyId} />
            ) : null}
          </GuestFields>
          {guests.length > 1 ? (
            <IconButton
              aria-label={"Don't add " + (splitNames(guest.names).name || "this guest")}
              onClick={() => setGuests(guests.filter((other) => other !== guest))}
            >
              <Close />
            </IconButton>
          ) : null}
        </Box>
      ))}
    </GuestForm>
  );
}

AddGuestsForm.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  onSaved: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

function RemoveGuestForm({ guest, party, onSaved, onCancel }) {
  const { busy, error, send } = useGuestChange(onSaved);
  const others = party.guests.filter((other) => other !== guest);
  const lastListed = others.every((other) => other.plusOne);

  return (
    <GuestForm
      label={"Remove " + guestName(guest)}
      error={error}
      onSubmit={() => send("remove", { guestId: guest.id }, `${guestName(guest)} removed`)}
      buttons={
        <>
          <Button autoFocus color="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="error" disabled={busy}>
            Remove
          </Button>
        </>
      }
    >
      <Typography variant="body1">
        Remove {guestName(guest)} from the guest list? This can&#39;t be undone.
        {guest.attending !== null ? " Their RSVP is deleted too." : ""}
        {lastListed && others.length > 0 ? " Their plus-one is removed too." : ""}
        {lastListed && (party.songs.length > 0 || party.note) ? " Any song request or note they left is deleted." : ""}
      </Typography>
    </GuestForm>
  );
}

RemoveGuestForm.propTypes = {
  guest: guestShape.isRequired,
  party: partyShape.isRequired,
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export function EditGuestForm({ guest, party, parties, onSaved, onClose }) {
  // The list can refresh while this is open. Comparing with the guest as they were when it opened
  // means only real edits are sent, so an RSVP that came in meanwhile is never overwritten.
  const [opened] = useState({
    names: [guest.name, ...guest.aliases].filter(Boolean).join(", "),
    attending: guest.attending,
    dietary: guest.dietary,
    partyId: party.id,
  });
  const [fields, setFields] = useState(opened);
  const [removing, setRemoving] = useState(false);
  const { busy, error, send } = useGuestChange(onSaved);

  if (removing) {
    return <RemoveGuestForm guest={guest} party={party} onSaved={onSaved} onCancel={() => setRemoving(false)} />;
  }

  const { names, attending, dietary, partyId } = fields;
  const { name, aliases } = splitNames(names);
  const change = {
    ...(names !== opened.names && { name, aliases }),
    ...(attending !== opened.attending && { attending }),
    ...(attending && dietary !== opened.dietary && { dietary }),
    ...(partyId !== opened.partyId && { partyId }),
  };
  const handleChange = (changed) => setFields({ ...fields, ...changed });
  const otherListedGuest = party.guests.some((other) => other !== guest && !other.plusOne);

  return (
    <GuestForm
      label={"Edit " + guestName(guest)}
      error={error}
      onSubmit={() => send("edit", { guestId: guest.id, ...change }, `${name || guestName(guest)} saved`)}
      startButton={
        <Button color="error" onClick={() => setRemoving(true)}>
          Remove
        </Button>
      }
      buttons={
        <>
          <Button color="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            disabled={busy || change.name === "" || Object.keys(change).length === 0}
          >
            Save
          </Button>
        </>
      }
    >
      <GuestFields fields={fields} onChange={handleChange}>
        {guest.plusOne ? null : (
          <PartyPicker
            parties={parties}
            newPartyLabel={otherListedGuest ? "Their own party" : null}
            value={partyId}
            onChange={(id) => handleChange({ partyId: id })}
          />
        )}
      </GuestFields>
    </GuestForm>
  );
}

EditGuestForm.propTypes = {
  guest: guestShape.isRequired,
  party: partyShape.isRequired,
  parties: PropTypes.arrayOf(partyShape).isRequired,
  onSaved: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
