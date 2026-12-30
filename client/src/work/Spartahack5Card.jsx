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
const androidLink = `https://developer.android.com/`;
const kotlinLink = `https://kotlinlang.org/`;
const androidJetpackLink = `https://developer.android.com/jetpack`;
const mySqlLink = `https://www.mysql.com/`;
const expressLink = `https://expressjs.com/`;
const nodeLink = `https://nodejs.org/`;
const geniusAPILink = `https://docs.genius.com/`;
const glideLink = `https://bumptech.github.io/glide/`;
const volleyLink = `https://developer.android.com/training/volley`;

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
      likeName="spartahack_card"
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
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        This hackathon project, <i>Laughable Lyrics</i>, is one of my
        favorites. We took inspiration from the popular{" "}
        <Link color="secondary" href={googleTranslateSingsLink}>
          <i>&#34;Google Translate Sings&#34;</i> YouTube videos
        </Link>{" "}
        and realized that we could automate the process of translating
        song lyrics to a bunch of different languages, then back to
        English.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        As you can see in the screenshots below, users could type in the
        name of any song, use the slider to select how many translations
        to make before translating back to English (the more translations,
        the wackier the result), and tap on the song they wanted to
        translate! The results were always hilarious.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We built the{" "}
        <Link color="secondary" href={androidLink}>
          Android
        </Link>{" "}
        app in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        for <i>Laughable Lyrics</i> using{" "}
        <Link color="secondary" href={androidJetpackLink}>
          Android Jetpack
        </Link>{" "}
        for architecture components, view models, and much more. Images in
        the search results were loaded using the{" "}
        <Link color="secondary" href={glideLink}>
          Glide
        </Link>{" "}
        library, and network calls were made using the{" "}
        <Link color="secondary" href={volleyLink}>
          Volley
        </Link>{" "}
        library. We used{" "}
        <Link color="secondary" href={geniusAPILink}>
          Genius.com&apos;s API
        </Link>{" "}
        to load song lyrics and the{" "}
        <Link color="secondary" href={translateAPILink}>
          Google Translate API
        </Link>{" "}
        to translate them. Our API was built in{" "}
        <Link color="secondary" href={nodeLink}>
          NodeJS
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={expressLink}>
          Express
        </Link>
        , and saves the funny translations to a{" "}
        <Link color="secondary" href={mySqlLink}>
          MySQL
        </Link>{" "}
        database.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        <i>Laughable Lyrics</i> was a very lighthearted app, just meant
        for a little entertainment and a few laughs. Unfortunately, the
        Google Translate API has some steep pricing on their usage and
        very small limits on their free tier (causing a few demo fails,
        oops!).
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
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We won
        <Typography color="secondary" sx={{
          display: "inline"
        }}>
          {" "}
          <b>
            <i>Most Creative/Funniest Hack</i>
          </b>
        </Typography>{" "}
        and a{" "}
        <Typography color="secondary" sx={{
          display: "inline"
        }}>
          <b>
            <i>Top 10 finish</i>
          </b>
        </Typography>{" "}
        for the project. We were never able to push it to production due
        to the rate limiting issue with the Google Translate API.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        View it on{" "}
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
