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
const javascriptLink = `https://www.javascript.com/`;
const hybridAppLink = `https://www.mobiloud.com/blog/native-web-or-hybrid-apps/`;

export default function ClippCard() {
  return (
    <WorkCard
      id="clipp_card"
      likeName="clipp_card"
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
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Clipp is a mobile application startup for trading pre-owned items
        without any monetary exchange. The idea is that you can post items
        on a virtual market that you would like to exchange, then
        swipe through items you would be willing to exchange for the item.
        If two people &quot;swipe right&quot; on each other&apos;s items,
        then they can meet up to exchange them without ever spending a
        dime! For example, I could want to get rid of my microwave oven,
        and somebody else could want to get rid of a ticket to the
        football game. If we both wanted the other item, we could meet up
        to exchange!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Users could upload items that they would like to trade, then
        &quot;swipe&quot; on items they would trade each item for. If two
        people &quot;swipe right&quot; on each other&apos;s items, they
        got matched in a custom messenger where they could coordinate a
        meeting to exchange items. No money involved!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Our 6-person development team from the
        <Link color="secondary" href={universityOfMichiganLink}>
          {" "}
          University of Michigan{" "}
        </Link>
        started building the
        <Link color="secondary" href={reactNativeLink}>
          {" "}
          React Native{" "}
        </Link>
        application in September 2019, and started beta testing in
        December 2019. The project required full-stack work, from the
        front-end development of the
        <Link color="secondary" href={javascriptLink}>
          {" "}
          JavaScript{" "}
        </Link>
        mobile applications to the back-end development of the
        <Link color="secondary" href={mongoDBLink}>
          {" "}
          MongoDB{" "}
        </Link>
        and
        <Link color="secondary" href={firebaseLink}>
          {" "}
          Firebase{" "}
        </Link>
        databases. Each developer contributed to different parts of the
        project at different times, working on any task that was critical
        to development progress. This gave all of us full-stack awareness
        and required teamwork and communication.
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
      <Typography variant="caption" sx={{
        marginBottom: "16px"
      }}>
        (note: these are just wireframes, not actual screenshots from the
        mobile application)
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        After successfully launching the beta application, we found less
        excitement for it than we had hoped for. Since we launched the
        beta app to University of Michigan students, part of the issue may
        have been launching right before winter break began. I believe
        that our issues were due to the fact that the app was still too
        buggy at the time for people to actually want to use it.
        Regardless, our project leaders shut down the project after a
        &quot;failed&quot; beta test, citing a lack of user interest. I
        maintain my disagreement with that conclusion.
      </Typography>
      <Typography variant="body2" sx={{
        marginBottom: "16px"
      }}>
        For what it&apos;s worth, I think that React Native is still far
        behind native mobile development at this point. We ran into
        countless issues with JavaScript and with different parts of the
        application working on just Android or just iOS, but not both. For
        those people who have to choose between a
        <Link color="secondary" href={hybridAppLink}>
          {" "}
          hybrid mobile application{" "}
        </Link>
        versus two native applications, my official recommendation is that
        it&apos;s way too early for a hybrid mobile application (like
        React Native) to be a smart choice for almost anyone. If you agree
        or disagree, I would love to discuss this further - please reach
        out!
      </Typography>
    </WorkCard>
  );
}
