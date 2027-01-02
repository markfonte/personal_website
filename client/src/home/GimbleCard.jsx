import { useEffect, useState } from "react";
import { Button, Card, CardActions, CardContent, CardHeader, Typography } from "@mui/material";
import PhotoWall from "../shared/PhotoWall.jsx";
import appleMusicLogo from "../static/logos/apple_music_logo.svg";
import youtubeLogo from "../static/logos/youtube_logo.svg";
import { MicArt } from "./cardArt.jsx";
import { gimblePhotos } from "./gimblePhotos.js";
import { muteHorn } from "./horn.js";
import RecordPlayer from "./RecordPlayer.jsx";

const spotifyLink = `https://open.spotify.com/artist/0CgETTTImSmkeCBkoUJiMg?autoplay=true&v=A`;
const appleMusicLink = `https://itunes.apple.com/us/artist/gimble-a-cappella/1221861150?ign-gact=3&ls=1`;
const youtubeLink = `https://www.youtube.com/channel/UCH2dQr26tAWVijoYdKHcgdg`;

const otherLinks = [
  { name: "Apple Music", image: appleMusicLogo, link: appleMusicLink },
  { name: "YouTube", image: youtubeLogo, link: youtubeLink },
];

const records = [
  { title: "XX", isAlbum: true, link: "https://open.spotify.com/album/6tgeYaO5FiHOzZuFcIEFTR" },
  { title: "Home", isAlbum: true, link: "https://open.spotify.com/album/2YI8uuf2AUnN2hRxXx4TIo" },
  { title: "Movement (Voices Only)", link: "https://open.spotify.com/track/2x3lNJtZj9QdDBzFroeVUZ" },
  { title: "The Joke", link: "https://open.spotify.com/track/3vJOfNgJsMcwbfQhQFjqJO" },
  { title: "Movement", link: "https://open.spotify.com/track/2BPMW7WPHvKVyyPHn3OUC6" },
  { title: "when the party's over", link: "https://open.spotify.com/track/0WteMpcOWgCTUnMfiBwJXC" },
  { title: "Fallingwater", link: "https://open.spotify.com/track/0qR0w1pbjEaQK5WI4vCCvK" },
  { title: "Dancing On My Own", link: "https://open.spotify.com/track/0syVmzCQYedVdmjHtxGy9K" },
  { title: "715 - CR∑∑KS", link: "https://open.spotify.com/track/69Wf0jtGtFujPkddCZMdCl" },
];

const wallHeight = { xs: "220px", sm: "300px" };

// Longer than the silence between two records.
const PHOTO_REST_MS = 3000;

const styles = {
  // Spotify allows nothing on top of its covers, so on phones the back to top button goes behind this card.
  card: {
    position: "relative",
    zIndex: 1201,
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "12px 12px 0",
  },
  intro: {
    maxWidth: "560px",
    margin: "4px auto 0",
    textWrap: "balance",
  },
};

export default function GimbleCard() {
  const [playing, setPlaying] = useState(false);
  const [still, setStill] = useState(false);

  // Spotify doesn't allow its music with a slideshow, so the photos hold still until the music stops.
  useEffect(() => {
    const timer = setTimeout(() => setStill(playing), playing ? 0 : PHOTO_REST_MS);
    return () => clearTimeout(timer);
  }, [playing]);

  // Nor does it allow other sounds on top of its music, such as the robotaxi's horn.
  useEffect(() => muteHorn(playing), [playing]);

  return (
    <Card raised id="gimble_card" className="large-card" sx={styles.card}>
      <PhotoWall label="Photos of Gimble" photos={gimblePhotos} height={wallHeight} oneRow still={still} />
      <CardContent sx={styles.content}>
        <div>
          <CardHeader
            className="card-header"
            title={<>Gimble A Cappella <MicArt /></>}
            subheader="my college singing group"
          />
          <Typography variant="body1" sx={styles.intro}>
            I sang, beatboxed and music directed for 4 years during my time at Gimble. We made some cool songs, check
            them out:
          </Typography>
        </div>
        <RecordPlayer
          artist="Gimble A Cappella"
          artistLink={spotifyLink}
          records={records}
          playing={playing}
          onPlayingChange={setPlaying}
        />
      </CardContent>
      <CardActions sx={{ justifyContent: "center" }}>
        {otherLinks.map(({ name, image, link }) => (
          <Button
            key={name}
            href={link}
            color="inherit"
            startIcon={<img src={image} style={{ height: "20px" }} alt="" />}
          >
            {name}
          </Button>
        ))}
      </CardActions>
    </Card>
  );
}
