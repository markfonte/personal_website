import { Activity, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Add, Edit } from "@mui/icons-material";
import { getCookie, setCookie } from "../shared/util/Cookies.js";
import { AddGuestsForm, EditGuestForm } from "./WeddingGuestForms.jsx";
import { answers, guestName, guestShape, partyShape } from "./guests.js";
import { eventShape } from "./rsvpEvents.js";

const styles = {
  controls: {
    display: "flex",
    flexDirection: { xs: "column", sm: "row" },
    alignItems: { xs: "stretch", sm: "center" },
    justifyContent: "space-between",
    gap: "16px",
    width: "100%",
  },
  sort: {
    width: { sm: "240px" },
    textAlign: "left",
  },
  // A phone's keyboard leaves little room for the matches.
  hiddenOnPhones: {
    display: { xs: "none", sm: "flex" },
  },
  table: {
    "& .MuiTableCell-root": {
      border: 0,
      paddingX: { xs: "4px", sm: "12px" },
    },
    "& .MuiTableCell-body": {
      paddingY: "12px",
      verticalAlign: "top",
    },
    // Lines only go between parties, so everyone in a party reads as one group.
    "& tbody > tr:first-of-type > .MuiTableCell-body": {
      borderTop: 1,
      borderColor: "divider",
    },
  },
  // Lines up with an edit form in the table below.
  addForm: {
    width: "100%",
    paddingX: { xs: "4px", sm: "12px" },
  },
  // Phones have no room for a dietary column, so it goes under the guest's name there.
  phoneOnly: {
    display: { xs: "block", sm: "none" },
  },
  notOnPhones: {
    display: { xs: "none", sm: "table-cell" },
  },
  // Set widths, so the columns don't shift with every letter of a search on phones.
  guestHeader: {
    width: { xs: "100%", sm: "auto" },
  },
  answerHeader: {
    minWidth: "96px",
  },
  aliases: {
    display: { xs: "block", sm: "inline" },
  },
  answerCell: {
    whiteSpace: "nowrap",
  },
  answerDate: {
    marginLeft: "8px",
  },
  editCell: {
    textAlign: "right",
  },
  // Level with the guest's name, without making the row taller.
  editButton: {
    marginY: "-6px",
  },
  row: {
    position: "relative",
  },
  // The floating buttons can cover the pencils, so on touch screens a tap anywhere on the guest works too.
  wholeRow: {
    "@media (pointer: coarse)": {
      position: "static",
      "&::after": { content: '""', position: "absolute", inset: 0 },
      "& .MuiTouchRipple-root": { borderRadius: 0 },
    },
  },
};

const collator = new Intl.Collator("en", { sensitivity: "base" });
const byName = (a, b) => collator.compare(guestName(a), guestName(b));
const answerOrder = (guest) => answers.findIndex((answer) => answer.attending === guest.attending);
const lastName = (guest) => guestName(guest).split(" ").at(-1);
const answeredAt = (guest) => guest.updated || "";

const sorts = [
  { key: "answer", label: "RSVP Status (Default)", compare: (a, b) => answerOrder(a) - answerOrder(b) || byName(a, b) },
  { key: "first", label: "First name", compare: byName },
  { key: "last", label: "Last name", compare: (a, b) => collator.compare(lastName(a), lastName(b)) || byName(a, b) },
  { key: "newest", label: "Newest RSVP", compare: (a, b) => answeredAt(b).localeCompare(answeredAt(a)) || byName(a, b) },
];

const sortCookie = "guest_list_sort";
const savedSort = () => (sorts.find((item) => item.key === getCookie(sortCookie)) || sorts[0]).key;

// SQLite saves times in UTC without saying so, like "2026-12-12 18:04:00".
function formatDate(updated) {
  return new Date(updated.replace(" ", "T") + "Z").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function GuestRow({ guest, party, parties, events, onSaved }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef(null);

  const close = () => {
    setEditing(false);
    editButton.current?.focus();
  };

  const handleSaved = (nextParties, message) => {
    onSaved(nextParties, message);
    close();
  };

  return (
    <>
      <TableRow sx={styles.row}>
        <TableCell component="th" scope="row">
          {guestName(guest)}
          {guest.aliases.length > 0 ? (
            <Typography component="span" variant="body2" color="text.secondary" sx={styles.aliases}>
              {` (${guest.aliases.join(", ")})`}
            </Typography>
          ) : null}
          {guest.dietary ? (
            <Typography variant="caption" color="text.secondary" sx={styles.phoneOnly}>
              Dietary: {guest.dietary}
            </Typography>
          ) : null}
          {events.filter(({ rsvp }) => rsvp in guest.events).map(({ rsvp, title }) => (
            <Typography key={rsvp} component="div" variant="caption" color="text.secondary">
              {title}: {guest.events[rsvp] ? "Attending" : "Not attending"}
            </Typography>
          ))}
        </TableCell>
        <TableCell sx={styles.answerCell}>
          {guest.attending === null ? (
            <Typography variant="body2" color="text.secondary">
              No answer
            </Typography>
          ) : (
            <>
              {guest.attending ? (
                <Chip size="small" color="success" label="Yes" />
              ) : (
                <Chip size="small" color="error" label="No" />
              )}
              <Typography variant="caption" color="text.secondary" sx={styles.answerDate}>
                {formatDate(guest.updated)}
              </Typography>
            </>
          )}
        </TableCell>
        <TableCell sx={styles.notOnPhones}>{guest.dietary}</TableCell>
        <TableCell sx={styles.editCell}>
          <IconButton
            ref={editButton}
            aria-label={"Edit " + guestName(guest)}
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
            sx={[styles.editButton, !editing && styles.wholeRow]}
          >
            <Edit fontSize="small" />
          </IconButton>
        </TableCell>
      </TableRow>
      {editing ? (
        <TableRow>
          <TableCell colSpan={4}>
            <EditGuestForm
              guest={guest}
              party={party}
              parties={parties}
              events={events}
              onSaved={handleSaved}
              onClose={close}
            />
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

GuestRow.propTypes = {
  guest: guestShape.isRequired,
  party: partyShape.isRequired,
  parties: PropTypes.arrayOf(partyShape).isRequired,
  events: PropTypes.arrayOf(eventShape).isRequired,
  onSaved: PropTypes.func.isRequired,
};

export default function WeddingGuestList({ parties, events, isShown, searching, onPartiesChange }) {
  const [sort, setSort] = useState(savedSort);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState({ open: false, message: "" });
  const addButton = useRef(null);

  const { compare } = sorts.find((item) => item.key === sort);
  // A party stays together, placed by whichever of its guests sorts first.
  const sorted = parties
    .map((party) => ({ ...party, guests: [...party.guests].sort(compare) }))
    .sort((a, b) => compare(a.guests[0], b.guests[0]));
  const anyShown = parties.some(isShown);
  const makeRoom = searching && anyShown && styles.hiddenOnPhones;

  const handleSort = (event) => {
    setSort(event.target.value);
    setCookie(sortCookie, event.target.value, 1000);
  };

  const closeAdd = () => {
    setAdding(false);
    addButton.current?.focus();
  };

  const handleSaved = (nextParties, message) => {
    onPartiesChange(nextParties);
    setSaved({ open: true, message });
  };

  const handleAdded = (nextParties, message) => {
    handleSaved(nextParties, message);
    closeAdd();
  };

  return (
    <>
      <Box sx={[styles.controls, makeRoom]}>
        <Button
          ref={addButton}
          variant="contained"
          color="secondary"
          startIcon={<Add />}
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          Add guests
        </Button>
        {parties.length > 0 ? (
          <TextField
            select
            size="small"
            label="Sort by"
            value={sort}
            onChange={handleSort}
            sx={styles.sort}
          >
            {sorts.map((option) => (
              <MenuItem key={option.key} value={option.key}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        ) : null}
      </Box>
      {adding ? (
        <Box sx={[styles.addForm, makeRoom]}>
          <AddGuestsForm parties={parties} events={events} onSaved={handleAdded} onClose={closeAdd} />
        </Box>
      ) : null}
      <Activity mode={anyShown ? "visible" : "hidden"}>
        <Table size="small" sx={styles.table}>
          <TableHead>
            <TableRow>
              <TableCell sx={styles.guestHeader}>Guest</TableCell>
              <TableCell sx={styles.answerHeader}>{events.find((event) => event.main).title}</TableCell>
              <TableCell sx={styles.notOnPhones}>Dietary</TableCell>
              <TableCell aria-label="Edit" />
            </TableRow>
          </TableHead>
          {sorted.map((party) => (
            <Activity key={party.id} mode={isShown(party) ? "visible" : "hidden"}>
              <TableBody>
                {party.guests.map((guest) => (
                  <GuestRow
                    key={guest.id}
                    guest={guest}
                    party={party}
                    parties={parties}
                    events={events}
                    onSaved={handleSaved}
                  />
                ))}
              </TableBody>
            </Activity>
          ))}
        </Table>
      </Activity>
      {parties.length > 0 && !anyShown ? (
        <Typography variant="body1">Nobody matches your search.</Typography>
      ) : null}
      <Snackbar
        open={saved.open}
        autoHideDuration={4000}
        onClose={() => setSaved({ ...saved, open: false })}
        message={saved.message}
      />
    </>
  );
}

WeddingGuestList.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  events: PropTypes.arrayOf(eventShape).isRequired,
  isShown: PropTypes.func.isRequired,
  searching: PropTypes.bool.isRequired,
  onPartiesChange: PropTypes.func.isRequired,
};
