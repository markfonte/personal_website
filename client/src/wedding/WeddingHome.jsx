import { useNavigate, useOutletContext } from "react-router";
import { Box, CardContent, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import PhotoWall from "../shared/PhotoWall.jsx";
import { weddingPhotoUrl } from "./api.js";
import ChangeLater from "./ChangeLater.jsx";
import { coverPhoto } from "./coverPhoto.js";
import Greeting from "./Greeting.jsx";
import { listOf } from "./groups.js";
import LinkedText from "./LinkedText.jsx";
import PageButton from "./PageButton.jsx";
import { loadDraft } from "./rsvpDraft.js";
import { hasReplied } from "./rsvpEvents.js";
import { draftToOpen } from "./rsvpSteps.js";
import { isUpcoming, privateEvents } from "./schedule.js";
import { joinLastWords } from "./textLinks.js";
import { Cover, PageCard, usePageTitle } from "./WeddingPage.jsx";
import WeddingStory from "./WeddingStory.jsx";

// Leaves room for the wedding date on the first screen.
const wallHeight = { xs: "clamp(260px, 100svh - 370px, 440px)", sm: "clamp(300px, 100svh - 340px, 520px)" };

const styles = {
  homeText: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  message: {
    maxWidth: "68ch",
    marginTop: "8px",
    lineHeight: 1.7,
    whiteSpace: "pre-line",
    textWrap: "pretty",
  },
  greeting: {
    fontSize: { xs: "1.6rem", sm: "1.9rem" },
    textWrap: "balance",
  },
  invitation: {
    marginTop: "8px",
    padding: "14px 24px 20px",
    border: 1,
    borderColor: ({ palette }) => alpha(palette.gold.main, 0.35),
    borderRadius: "12px",
    backgroundColor: "gold.tint",
  },
  invitedTo: {
    // The grid gives them one width where they stack.
    display: { xs: "grid", sm: "flex" },
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
    marginTop: "10px",
  },
};

// The RSVP page can open one that was started for someone else instead.
function opensOwnRsvp(guest) {
  const draft = draftToOpen(loadDraft(), guest);
  return !draft || draft.form.party.id === guest.party.id;
}

function homePhotos(photos) {
  return [
    coverPhoto,
    ...listOf(photos).map(({ file, small = file, width = 4, height = 3, caption }) => ({
      src: weddingPhotoUrl(file),
      small: weddingPhotoUrl(small),
      width,
      height,
      alt: caption || "Ellie and Mark",
    })),
  ];
}

export default function WeddingHome() {
  const { content, guest, forgetGuest } = useOutletContext();
  const navigate = useNavigate();
  const home = content.home || {};
  const events = privateEvents(content);
  const upcoming = events.filter(isUpcoming);
  const replied = guest ? hasReplied(content, guest.party) : false;
  const photos = homePhotos(content.photos);
  usePageTitle();

  const notMe = () => forgetGuest().then((forgotten) => {
    if (forgotten) {
      window.scrollTo(0, 0);
      navigate("/ellie/rsvp");
    }
  });

  return (
    <PageCard>
      <Cover title={home.date || "Coming soon."} subheader={home.location} family={events.length > 0}>
        {photos.length > 1 ? (
          <PhotoWall label="Photos of Ellie and Mark" photos={photos} height={wallHeight} />
        ) : null}
      </Cover>
      <CardContent sx={styles.homeText}>
        {guest ? (
          <Greeting variant="h4" onNotMe={notMe} sx={styles.greeting}>Welcome back, {guest.name}!</Greeting>
        ) : null}
        {content.rsvpOpen ? (
          <>
            <PageButton to="/ellie/rsvp" variant="contained">
              {replied && opensOwnRsvp(guest) ? "See or update your RSVP" : "RSVP"}
            </PageButton>
            {replied ? null : <ChangeLater />}
          </>
        ) : null}
        {upcoming.length > 0 && !replied ? (
          <Box sx={styles.invitation}>
            <Typography>You&#39;re also invited to our</Typography>
            <Box sx={styles.invitedTo}>
              {upcoming.map(({ id, title }) => (
                <PageButton key={title} to={id ? `/ellie/schedule?open=${id}` : "/ellie/schedule"} color="gold">
                  {title}
                </PageButton>
              ))}
            </Box>
          </Box>
        ) : null}
        {home.message ? (
          <Typography sx={styles.message}><LinkedText>{joinLastWords(home.message)}</LinkedText></Typography>
        ) : null}
        {home.story ? <WeddingStory {...home.story} /> : null}
      </CardContent>
    </PageCard>
  );
}
