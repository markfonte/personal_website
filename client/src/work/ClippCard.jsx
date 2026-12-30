import clippWireframeScreenshotOne from "../static/screenshots/clipp_wireframe_screenshot_1.webp";

import clippWireframeScreenshotTwo from "../static/screenshots/clipp_wireframe_screenshot_2.webp";

import clippWireframeScreenshotThree from "../static/screenshots/clipp_wireframe_screenshot_3.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const universityOfMichiganLink = `https://umich.edu`;
const reactNativeLink = `https://reactnative.dev/`;
const firebaseLink = `https://firebase.google.com/`;
const mongoDBLink = `https://www.mongodb.com/`;

export default function ClippCard() {
  return (
    <WorkCard
      id="clipp_card"
      title="Clipp"
      subheader="Full Stack Developer"
      logo="/media/clipp_logo.svg"
      whiteLogoInDarkMode
      logoAlt="Clipp logo"
      logoSx={{ aspectRatio: "1", maxWidth: "200px" }}
      dates="September 2019 → January 2020"
      types={["Startup"]}
      skills={["Firebase", "JavaScript", "React Native"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        Clipp was a mobile application startup for trading pre-owned items without
        any monetary exchange. Users uploaded items that they would like to trade,
        then &quot;swiped&quot; on items they would trade each item for. If two
        people &quot;swiped right&quot; on each other&apos;s items, they got
        matched in a custom messenger where they could coordinate a meeting to
        exchange items.
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        Our 6-person development team from the{" "}
        <Link color="secondary" href={universityOfMichiganLink}>
          University of Michigan
        </Link>{" "}
        started building the{" "}
        <Link color="secondary" href={reactNativeLink}>
          React Native
        </Link>{" "}
        application in September 2019, and started beta testing in December 2019.
        The project required full-stack work, from the front-end development of
        the mobile applications to the back-end development of the{" "}
        <Link color="secondary" href={mongoDBLink}>
          MongoDB
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={firebaseLink}>
          Firebase
        </Link>{" "}
        databases. The project was shut down after the beta test.
      </Typography>
      <img
        src={clippWireframeScreenshotOne}
        style={phoneScreenshot}
        alt="Clipp wireframe screenshot 1"
      />
      <img
        src={clippWireframeScreenshotTwo}
        style={phoneScreenshot}
        alt="Clipp wireframe screenshot 2"
      />
      <img
        src={clippWireframeScreenshotThree}
        style={phoneScreenshot}
        alt="Clipp wireframe screenshot 3"
      />
      <br />
      <Typography variant="caption">
        (note: these are just wireframes, not actual screenshots from the mobile
        application)
      </Typography>
    </WorkCard>
  );
}
