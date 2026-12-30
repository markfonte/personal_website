import laughableLyricsLogo from "../static/logos/laughable_lyrics_logo.svg";
import { Box, Link, Typography } from "@mui/material";

import laughableLyricsScreenshotOne from "../static/screenshots/laughable_lyrics_screenshot_1.webp";
import laughableLyricsScreenshotTwo from "../static/screenshots/laughable_lyrics_screenshot_2.webp";
import laughableLyricsScreenshotThree from "../static/screenshots/laughable_lyrics_screenshot_3.webp";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";
import whiteInDarkMode from "../shared/whiteInDarkMode.js";

const laughableLyricsDevpostLink = `https://devpost.com/software/laughable-lyrics`;
const laughableLyricsGithubLink = `https://github.com/nathan815/Laughable-Lyrics`;
const googleTranslateSingsLink = `https://www.youtube.com/watch?v=2bVAoVlFYf0`;
const translateAPILink = `https://cloud.google.com/translate/`;
const kotlinLink = `https://kotlinlang.org/`;
const expressLink = `https://expressjs.com/`;
const nodeLink = `https://nodejs.org/`;
const geniusAPILink = `https://docs.genius.com/`;

const styles = {
  laughableLyricsLogo: {
    width: "40%",
    height: "auto",
  },
};

export default function Spartahack5Card() {
  return (
    <WorkCard
      id="spartahack5_card"
      title="Laughable Lyrics"
      subheader="Hackathon Project @ SpartaHack V"
      logo="/media/spartahack_banner.webp"
      logoAlt="SpartaHack V banner"
      logoSx={{ aspectRatio: "818 / 243" }}
      dates="January 2019"
      types={["Hackathon"]}
      skills={[
        "Android",
        "Android Jetpack",
        "Express.js",
        "JavaScript",
        "Kotlin",
        "MySQL",
      ]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        We took inspiration from the popular{" "}
        <Link color="secondary" href={googleTranslateSingsLink}>
          <i>&#34;Google Translate Sings&#34;</i> YouTube videos
        </Link>{" "}
        and automated the process of translating song lyrics to a bunch of
        different languages, then back to English. Users could type in the name
        of any song and select how many translations to make (the more
        translations, the wackier the result).
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        We built the Android app in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>
        , and our API in{" "}
        <Link color="secondary" href={nodeLink}>
          NodeJS
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={expressLink}>
          Express
        </Link>
        . We used{" "}
        <Link color="secondary" href={geniusAPILink}>
          Genius.com&apos;s API
        </Link>{" "}
        to load song lyrics and the{" "}
        <Link color="secondary" href={translateAPILink}>
          Google Translate API
        </Link>{" "}
        to translate them.
      </Typography>
      <img
        src={laughableLyricsScreenshotOne}
        style={phoneScreenshot}
        alt="Laughable Lyrics Screenshot 1"
      />
      <img
        src={laughableLyricsScreenshotTwo}
        style={phoneScreenshot}
        alt="Laughable Lyrics Screenshot 2"
      />
      <img
        src={laughableLyricsScreenshotThree}
        style={phoneScreenshot}
        alt="Laughable Lyrics Screenshot 3"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        We won{" "}
        <Box component="b" sx={{ color: "secondary.main" }}>
          <i>Most Creative/Funniest Hack</i>
        </Box>{" "}
        and a{" "}
        <Box component="b" sx={{ color: "secondary.main" }}>
          <i>Top 10 finish</i>
        </Box>
        . View it on{" "}
        <Link color="secondary" href={laughableLyricsDevpostLink}>
          Devpost
        </Link>{" "}
        or{" "}
        <Link color="secondary" href={laughableLyricsGithubLink}>
          GitHub
        </Link>
      </Typography>
      <Box
        component="img"
        src={laughableLyricsLogo}
        sx={[styles.laughableLyricsLogo, whiteInDarkMode]}
        title="Laughable Lyrics logo"
        alt="Laughable Lyrics logo"
      />
    </WorkCard>
  );
}
