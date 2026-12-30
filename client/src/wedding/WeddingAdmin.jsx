import { Activity, useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Divider,
  TextField,
  Typography,
} from "@mui/material";
import { LIMITS, weddingLoad, weddingLogin } from "./api.js";
import { guestName, guestShape, joinNames, partyShape, splitNames } from "./guests.js";
import { answerTo, eventShape, withMainEvent } from "./rsvpEvents.js";
import { PasswordForm, WeddingPage, loadErrorMessage, loginErrorMessage } from "./Wedding.jsx";
import { useGuestChange } from "./WeddingGuestForms.jsx";
import WeddingGuestList from "./WeddingGuestList.jsx";
import WeddingLoading from "./WeddingLoading.jsx";
import WeddingSearch from "./WeddingSearch.jsx";
import { SongList, songPanel, SpotifyLogo, useSongDetails } from "./WeddingSongs.jsx";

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
  otherEvent: {
    marginTop: "12px",
  },
  lists: {
    scrollMarginTop: "8px",
  },
  // Tall enough that even one match can sit at the top of the screen.
  searching: {
    minHeight: "100vh",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  message: {
    whiteSpace: "pre-line",
  },
  songs: {
    ...songPanel,
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%",
    padding: { xs: "12px", sm: "16px" },
  },
  songsHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
  missingParty: {
    display: "flex",
    flexDirection: "column",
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
  missingName: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr auto",
    alignItems: "start",
    gap: "8px",
  },
  missingGuest: {
    paddingTop: "8px",
  },
  divider: {
    marginTop: "24px",
    marginBottom: "24px",
  },
};

function Stat({ value, label }) {
  return (
    <Box>
      <Typography variant="h4" component="p">{value}</Typography>
      <Typography variant="body2">{label}</Typography>
    </Box>
  );
}

Stat.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

function MissingName({ guest, onSaved }) {
  const [typed, setTyped] = useState("");
  const { busy, error, send } = useGuestChange((parties) => {
    setTyped("");
    onSaved(parties);
  });
  const label = guest.name ? "Last name" : "Full name";

  const handleSubmit = (event) => {
    event.preventDefault();
    const { name, aliases } = splitNames(`${guest.name} ${typed}`);
    send("edit", { guestId: guest.id, name, aliases: [...guest.aliases, ...aliases] });
  };

  return (
    <Box component="form" sx={styles.missingName} onSubmit={handleSubmit}>
      <Typography variant="body1" sx={styles.missingGuest}>
        {guestName(guest)}
      </Typography>
      <TextField
        size="small"
        label={label}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        error={Boolean(error)}
        helperText={error}
        slotProps={{
          htmlInput: {
            maxLength: LIMITS.name - guest.name.length - 1,
            "aria-label": `${label} for ${guestName(guest)}`,
          },
        }}
      />
      <Button
        type="submit"
        variant="contained"
        color="secondary"
        disabled={busy || !typed.trim()}
        aria-label={"Save name for " + guestName(guest)}
      >
        Save
      </Button>
    </Box>
  );
}

MissingName.propTypes = {
  guest: guestShape.isRequired,
  onSaved: PropTypes.func.isRequired,
};

function simplify(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function Section({ title, children }) {
  return (
    <>
      <Divider sx={styles.divider} />
      <Box sx={styles.section}>
        <Typography variant="h5" component="h3" color="secondary">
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

function PartySongs({ parties }) {
  const [playing, setPlaying] = useState(null);
  const requestedBy = new Map();
  parties.forEach((party) => party.songs.forEach((song) => {
    requestedBy.set(song, [...(requestedBy.get(song) || []), joinNames(party.guests)]);
  }));
  const songs = [...requestedBy.keys()].sort((a, b) => requestedBy.get(b).length - requestedBy.get(a).length);
  const [details] = useSongDetails(songs, "admin/songs/find");

  // Otherwise a song hidden by a search would start again when the search is cleared.
  if (playing && !requestedBy.has(playing)) {
    setPlaying(null);
  }

  return (
    <Box sx={styles.songs}>
      <Box sx={styles.songsHeader}>
        <Typography variant="body2" color="text.secondary">
          {songs.length === 1 ? "1 song" : `${songs.length} songs`}
        </Typography>
        {songs.some((song) => details[song]) ? <SpotifyLogo /> : null}
      </Box>
      <SongList
        songs={songs}
        details={details}
        requestedBy={requestedBy}
        playing={playing}
        onPlay={(song) => setPlaying(song === playing ? null : song)}
      />
    </Box>
  );
}

PartySongs.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
};

function PartyNotes({ parties }) {
  return parties
    .filter((party) => party.note)
    .map((party) => (
      <Box key={party.id}>
        <Typography variant="body1" sx={styles.message}>
          “{party.note}”
        </Typography>
        <Typography variant="body2" color="text.secondary">
          from {joinNames(party.guests)}
        </Typography>
      </Box>
    ));
}

PartyNotes.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
};

function RsvpList({ parties, events, onPartiesChange }) {
  const [search, setSearch] = useState("");
  const lists = useRef(null);
  const wanted = simplify(search.trim());
  const isWanted = (guest) => [guestName(guest), ...guest.aliases].some((name) => simplify(name).includes(wanted));
  const isShown = (party) => party.guests.some(isWanted);
  const shown = parties.filter(isShown);

  const guests = parties.flatMap((party) => party.guests);
  const shownGuests = shown.flatMap((party) => party.guests);
  const missingCount = shownGuests.filter((guest) => guest.needsName).length;
  // Shown ones go first, because each party after the first has a line above it.
  const missingParties = parties
    .filter((party) => party.guests.some((guest) => guest.needsName))
    .sort((a, b) => isShown(b) - isShown(a));
  const mainEvent = events.find((event) => event.main);
  const count = (attending, event = mainEvent) =>
    guests.filter((guest) => (answerTo(event, guest) ?? null) === attending).length;
  const answered = parties.filter((party) => party.guests.every((guest) => guest.attending !== null));
  const newestFirst = [...shown].sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));

  // The search can be used from anywhere on the page, so bring the matches to it.
  const showLists = () => lists.current.scrollIntoView();
  useEffect(() => {
    if (wanted) {
      showLists();
    }
  }, [wanted]);

  return (
    <WeddingPage title="RSVPs">
      {parties.length === 0 ? (
        <Typography variant="body1">Nobody is on the guest list yet.</Typography>
      ) : (
        <Box sx={styles.summary}>
          <Typography variant="h6" component="h3">{mainEvent.title}</Typography>
          <Box sx={styles.stats}>
            <Stat value={count(true)} label="attending" />
            <Stat value={count(false)} label="not attending" />
            <Stat value={count(null)} label="no answer yet" />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {answered.length} of {parties.length} parties have answered
          </Typography>
          {events.filter((event) => !event.main).map((event) => (
            <Box key={event.rsvp} sx={styles.otherEvent}>
              <Typography variant="h6" component="h3">{event.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {count(true, event)} attending, {count(false, event)} not attending
                {/* Only some guests are asked about a private event, and the list doesn't say who. */}
                {event.private ? "" : `, ${count(null, event)} no answer yet`}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
      <Box ref={lists} sx={[styles.lists, wanted && styles.searching]}>
        <WeddingSearch
          value={search}
          onChange={setSearch}
          onOpen={showLists}
          count={wanted ? `${shownGuests.length} of ${guests.length} guests` : ""}
        />
        {/* Hidden instead of removed, here and in the guest list, so a search doesn't lose unsaved typing. */}
        <Activity mode={missingCount > 0 ? "visible" : "hidden"}>
          <Section title={`Missing names (${missingCount})`}>
            <Typography variant="body2" color="text.secondary">
              Guests can&#39;t find themselves on the RSVP page until they have a last name.
            </Typography>
            {missingParties.map((party) => (
              <Activity key={party.id} mode={isShown(party) ? "visible" : "hidden"}>
                <Box sx={styles.missingParty}>
                  {party.guests.map((guest) => (guest.needsName ? (
                    <MissingName key={guest.id} guest={guest} onSaved={onPartiesChange} />
                  ) : (
                    <Typography key={guest.id} variant="body1">
                      {guestName(guest)}
                    </Typography>
                  )))}
                </Box>
              </Activity>
            ))}
          </Section>
        </Activity>
        <Section title="Guest list">
          <WeddingGuestList
            parties={parties}
            events={events}
            isShown={isShown}
            searching={wanted !== ""}
            onPartiesChange={onPartiesChange}
          />
        </Section>
        {shown.some((party) => party.songs.length > 0) ? (
          <Section title="Song requests">
            <PartySongs parties={newestFirst} />
          </Section>
        ) : null}
        {shown.some((party) => party.note) ? (
          <Section title="Notes">
            <PartyNotes parties={newestFirst} />
          </Section>
        ) : null}
      </Box>
    </WeddingPage>
  );
}

RsvpList.propTypes = {
  parties: PropTypes.arrayOf(partyShape).isRequired,
  events: PropTypes.arrayOf(eventShape).isRequired,
  onPartiesChange: PropTypes.func.isRequired,
};

function mainEventFirst(events) {
  const all = withMainEvent(events);
  return [...all.filter((event) => event.main), ...all.filter((event) => !event.main)];
}

export default function WeddingAdmin({ onAuthenticated }) {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [parties, setParties] = useState(null);
  const [events, setEvents] = useState([]);

  const enter = useCallback((data) => {
    setParties(data.parties);
    setEvents(mainEventFirst(data.events));
    setStatus("authed");
    onAuthenticated();
  }, [onAuthenticated]);

  useEffect(() => {
    const abortController = new window.AbortController();
    weddingLoad("admin/rsvps", abortController.signal)
      .then(enter)
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setError(loadErrorMessage(err));
        setStatus("login");
      });

    return () => abortController.abort();
  }, [enter]);

  const handleLogin = (password) => {
    setError("");
    setStatus("submitting");
    weddingLogin("admin/login", password)
      .then(enter)
      .catch((err) => {
        setError(loginErrorMessage(err));
        setStatus("login");
      });
  };

  if (status === "loading") {
    return <WeddingLoading />;
  }

  if (status === "authed" && parties) {
    return <RsvpList parties={parties} events={events} onPartiesChange={setParties} />;
  }

  return (
    <WeddingPage title="RSVPs">
      <Typography variant="body1" sx={styles.intro}>
        This page is just for Ellie and Mark. Enter the admin password to see everyone&#39;s answers and
        edit the guest list.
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

WeddingAdmin.propTypes = {
  onAuthenticated: PropTypes.func.isRequired,
};
