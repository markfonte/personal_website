import spotlightScreenshotOne from "../static/screenshots/spotlight_screenshot_1.webp";
import spotlightScreenshotTwo from "../static/screenshots/spotlight_screenshot_2.webp";
import spotlightScreenshotThree from "../static/screenshots/spotlight_screenshot_3.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const kotlinLink = `https://kotlinlang.org/`;
const firebaseLink = `https://firebase.google.com/`;
const spotlightGithubLink = `https://github.com/markfonte/Spotlight_Android`;

export default function SpotlightCard() {
  return (
    <WorkCard
      id="spotlight_card"
      title="Spotlight"
      subheader="Dev Lead & Android Developer"
      logo="/media/spotlight_logo.png"
      logoAlt="Spotlight logo"
      logoSx={{ aspectRatio: "288 / 115", maxWidth: "500px" }}
      dates="September 2018 → July 2019"
      types={["Startup", "Class Project"]}
      skills={["Android", "Android Jetpack", "Firebase", "Kotlin"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        This startup came from a class project during junior year of college. It
        was a mobile application that streamlined the recruitment process for
        students trying to find which sorority they wanted to join. I was the dev
        lead and primarily developed the Android app, which was built in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        with{" "}
        <Link color="secondary" href={firebaseLink}>
          Firebase
        </Link>{" "}
        for authentication, storage and realtime database updates. We built a
        successful MVP (minimum viable product), but were unable to find an
        appropriate monetization model for it.
      </Typography>
      <img
        src={spotlightScreenshotOne}
        style={phoneScreenshot}
        alt="Spotlight screenshot 1"
      />
      <img
        src={spotlightScreenshotTwo}
        style={phoneScreenshot}
        alt="Spotlight screenshot 2"
      />
      <img
        src={spotlightScreenshotThree}
        style={phoneScreenshot}
        alt="Spotlight screenshot 3"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        View it on{" "}
        <Link color="secondary" href={spotlightGithubLink}>
          GitHub
        </Link>
      </Typography>
    </WorkCard>
  );
}
