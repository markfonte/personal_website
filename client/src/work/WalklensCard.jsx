import walklensScreenshotOne from "../static/screenshots/walklens_screenshot_1.webp";
import walklensScreenshotTwo from "../static/screenshots/walklens_screenshot_2.webp";
import walklensScreenshotThree from "../static/screenshots/walklens_screenshot_3.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const walklensGithubLink = `https://github.com/markfonte/WalkLens`;
const roadsAPILink = `https://developers.google.com/maps/documentation/roads/intro`;
const kotlinLink = `https://kotlinlang.org/`;
const androidJetpackLink = `https://developer.android.com/jetpack`;

export default function WalklensCard() {
  return (
    <WorkCard
      id="walklens_card"
      title="WalkLens"
      subheader="Android Developer"
      logo="/media/walklens_logo.svg"
      whiteLogoInDarkMode
      logoAlt="WalkLens logo"
      logoSx={{ aspectRatio: "1", maxWidth: "200px" }}
      dates="September 2019 → December 2019"
      types={["Class Project"]}
      skills={["Android", "Android Jetpack", "Kotlin"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        This project was built in my EECS 441: Mobile App Development for
        Entrepreneurs class during senior year. If the app determined that a user
        was approaching a road, it sent a notification to alert them to look up
        from their phone. Built in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={androidJetpackLink}>
          Android Jetpack
        </Link>
        , it ran as a background process and used the{" "}
        <Link color="secondary" href={roadsAPILink}>
          Google Roads API
        </Link>{" "}
        to find the nearest road.
      </Typography>
      <img
        src={walklensScreenshotOne}
        style={phoneScreenshot}
        alt="WalkLens screenshot 1"
      />
      <img
        src={walklensScreenshotTwo}
        style={phoneScreenshot}
        alt="WalkLens screenshot 2"
      />
      <img
        src={walklensScreenshotThree}
        style={phoneScreenshot}
        alt="WalkLens screenshot 3"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        View it on{" "}
        <Link color="secondary" href={walklensGithubLink}>
          GitHub
        </Link>
      </Typography>
    </WorkCard>
  );
}
