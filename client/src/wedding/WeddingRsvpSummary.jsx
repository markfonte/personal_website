import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Divider, Typography } from "@mui/material";
import { CheckCircleOutlined } from "@mui/icons-material";
import SpotifyLogo, { songPanel } from "../shared/SpotifyLogo.jsx";
import { joinNames } from "./guests.js";
import { answerTo, askedEventShape } from "./rsvpEvents.js";
import { SongList, useSongDetails } from "./WeddingSongs.jsx";
import SongTerms from "./WeddingSongTerms.jsx";

const styles = {
  saved: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  row: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: "8px",
    textAlign: "left",
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  // Lines its text up with the right edge.
  update: {
    minWidth: 0,
    padding: "6px 8px",
    marginRight: "-8px",
  },
  songs: {
    ...songPanel,
    textAlign: "left",
  },
  songList: {
    padding: "12px 16px",
  },
  logo: {
    // With the row's own padding, leaves the clear space the logo needs around it.
    padding: "4px 0",
  },
};

export function SavedMessage({ children }) {
  return (
    <Box role="alert" sx={styles.saved}>
      <CheckCircleOutlined color="success" />
      {children}
    </Box>
  );
}

SavedMessage.propTypes = {
  children: PropTypes.node.isRequired,
};

function SummaryRow({ label, empty, onUpdate, children }) {
  const action = empty ? "Add" : "Update";
  return (
    <>
      <Divider />
      <Box sx={styles.row}>
        <Box sx={styles.text}>
          <Typography variant="h6" component="h4">{label}</Typography>
          {empty ? "None" : children}
        </Box>
        <Button color="secondary" aria-label={`${action} ${label}`} onClick={onUpdate} sx={styles.update}>
          {action}
        </Button>
      </Box>
    </>
  );
}

SummaryRow.propTypes = {
  label: PropTypes.string.isRequired,
  empty: PropTypes.bool,
  onUpdate: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export function Attendance({ event, guests }) {
  const coming = guests.filter((guest) => answerTo(event, guest));
  const notComing = guests.filter((guest) => !answerTo(event, guest));
  return (
    <>
      {coming.length > 0 ? <div>Attending: {joinNames(coming)}</div> : null}
      {notComing.length > 0 ? <div>Not attending: {joinNames(notComing)}</div> : null}
    </>
  );
}

Attendance.propTypes = {
  event: askedEventShape.isRequired,
  guests: PropTypes.arrayOf(PropTypes.shape({
    attending: PropTypes.bool,
    events: PropTypes.objectOf(PropTypes.bool).isRequired,
  })).isRequired,
};

// Any guest can look up any party, so a saved note or dietary preference is mentioned but never shown.
export default function RsvpSummary({ events, party, onUpdate }) {
  const [details] = useSongDetails(party.songs, "songs/find");
  const [playing, setPlaying] = useState(null);
  const withDietary = party.guests.filter((guest) => guest.attending && guest.hasDietary);
  const savedFor = party.guests.length > 1 ? "Saved for " + joinNames(withDietary) : "Saved";

  return (
    <>
      {events.map((event) => (
        <SummaryRow key={event.step} label={event.title} onUpdate={() => onUpdate(event.step)}>
          <Attendance event={event} guests={party.guests} />
        </SummaryRow>
      ))}
      {party.guests.some((guest) => guest.attending) ? (
        <>
          <SummaryRow
            label="Dietary preferences"
            empty={withDietary.length === 0}
            onUpdate={() => onUpdate("dietary")}
          >
            {savedFor}
          </SummaryRow>
          <SummaryRow label="Song requests" empty={party.songs.length === 0} onUpdate={() => onUpdate("songs")} />
          {party.songs.length > 0 ? (
            <Box sx={styles.songs}>
              <Box sx={styles.songList}>
                <SongList
                  songs={party.songs}
                  details={details}
                  playing={playing}
                  onPlay={(song) => setPlaying(song === playing ? null : song)}
                />
              </Box>
              {party.songs.some((song) => details[song]) ? (
                <SongTerms>
                  <Box sx={styles.logo}><SpotifyLogo /></Box>
                </SongTerms>
              ) : null}
            </Box>
          ) : null}
        </>
      ) : null}
      <SummaryRow label="Note to Ellie & Mark" empty={!party.hasNote} onUpdate={() => onUpdate("note")}>
        Saved
      </SummaryRow>
      <Divider />
    </>
  );
}

RsvpSummary.propTypes = {
  events: PropTypes.arrayOf(askedEventShape).isRequired,
  party: PropTypes.shape({
    songs: PropTypes.arrayOf(PropTypes.string).isRequired,
    hasNote: PropTypes.bool.isRequired,
    guests: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string.isRequired,
      attending: PropTypes.bool,
      hasDietary: PropTypes.bool.isRequired,
    })).isRequired,
  }).isRequired,
  onUpdate: PropTypes.func.isRequired,
};
