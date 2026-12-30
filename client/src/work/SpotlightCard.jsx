import spotlightScreenshotOne from "../static/screenshots/spotlight_screenshot_1.webp";
import spotlightScreenshotTwo from "../static/screenshots/spotlight_screenshot_2.webp";
import spotlightScreenshotThree from "../static/screenshots/spotlight_screenshot_3.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const androidLink = `https://developer.android.com/`;
const kotlinLink = `https://kotlinlang.org/`;
const androidJetpackLink = `https://developer.android.com/jetpack`;
const iOSLink = `https://developer.apple.com/`;
const firebaseLink = `https://firebase.google.com/`;
const googleMapsApiLink = `https://developers.google.com/maps/documentation`;
const architectureComponentsLink = `https://developer.android.com/topic/libraries/architecture`;
const snapshotListenersLink = `https://firebase.google.com/docs/firestore/query-data/listen`;
const spotlightGithubLink = `https://github.com/markfonte/Spotlight_Android`;

export default function SpotlightCard() {
  return (
    <WorkCard
      id="spotlight_card"
      likeName="spotlight_card"
      title="Spotlight"
      subheader="Dev Lead & Android Developer"
      logo="/media/spotlight_logo.png"
      logoAlt="Spotlight logo"
      logoSx={{ aspectRatio: "288 / 115", maxWidth: "500px" }}
      dates="September 2018 → July 2019"
      types={["Startup", "Class Project"]}
      skills={["Android", "Android Jetpack", "Firebase", "Kotlin"]}
    >
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        This startup came from a class project
        during junior year of college. Since one of our group members was
        in a sorority at school, she saw a need for a mobile application
        that would streamline the &quot;recruitment&quot; process for
        sorority girls as they were trying to find which sorority they
        wanted to join.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We built an{" "}
        <Link color="secondary" href={androidLink}>
          Android
        </Link>{" "}
        and an{" "}
        <Link color="secondary" href={iOSLink}>
          iOS
        </Link>{" "}
        application. I was the dev lead, so I was in charge of development
        and primarily just developed the Android app. Both applications
        were built using{" "}
        <Link color="secondary" href={firebaseLink}>
          Firebase
        </Link>{" "}
        for authentication, static storage, a NoSQL database, analytics,
        etc. The Android application was built in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        using{" "}
        <Link color="secondary" href={androidJetpackLink}>
          Android Jetpack
        </Link>
        ,{" "}
        <Link color="secondary" href={architectureComponentsLink}>
          architecture components
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={googleMapsApiLink}>
          Google Maps APIs
        </Link>
        .
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        There were lots of fun technical challenges in this project, like
        using{" "}
        <Link color="secondary" href={snapshotListenersLink}>
          Firebase snapshot listeners
        </Link>{" "}
        to get realtime database updates, and getting items in the
        &quot;Ranking&quot; list to reorder correctly when moving items
        around. Even though I am not an iOS developer, getting to work
        closely with the iOS app was also so much fun.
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
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We worked on this project for a long time and built a successful
        MVP (minimum viable product) and more. Unfortunately, we were
        never able to get it off the ground on more than a trial basis
        because we were unable to find an appropriate monetization model
        for the product. The learning experience of building a
        full-fledged Android application from scratch can never be taken
        away!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        View it on
        <Link color="secondary" href={spotlightGithubLink}>
          {" "}
          GitHub
        </Link>
      </Typography>
    </WorkCard>
  );
}
