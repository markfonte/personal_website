import instEventsScreenshotOne from "../static/screenshots/instevents_screenshot_1.webp";
import instEventsScreenshotTwo from "../static/screenshots/instevents_screenshot_2.webp";
import instEventsScreenshotThree from "../static/screenshots/instevents_screenshot_3.webp";
import mhacksNathanAndMark from "../static/photos/mhacks_mark_and_nathan.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";
const instEventsGithubLink = `https://github.com/markfonte/InstEvents`;
const nathanWebsiteLink = `https://nathanieljohnson.me/`;
const mhacksLink = `https://staging.mhacks.org/`;
const googleMapsLink = `https://www.google.com/maps`;
const kotlinLink = `https://kotlinlang.org/`;
const androidJetpackLink = `https://developer.android.com/jetpack`;

export default function MHacks12Card() {
  return (
    <WorkCard
      id="mhacks12_card"
      title="InstEvents"
      subheader="Hackathon Project @ MHacks 12"
      logo="/media/mhacks_banner.webp"
      logoAlt="MHacks 12 banner"
      logoSx={{ aspectRatio: "820 / 360" }}
      dates="October 2019"
      types={["Hackathon"]}
      skills={["Android", "Android Jetpack", "Kotlin", "Firebase"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        <Link color="secondary" href={nathanWebsiteLink}>
          Nathan
        </Link>{" "}
        and I made the InstEvents app during the 36 hours of{" "}
        <Link color="secondary" href={mhacksLink}>
          MHacks 12
        </Link>
        . I was craving an app that I could open up to instantly view current
        events in my area. Built in{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={androidJetpackLink}>
          Android Jetpack
        </Link>
        , it features a{" "}
        <Link color="secondary" href={googleMapsLink}>
          Google Maps
        </Link>{" "}
        view that immediately opens to show today&apos;s current and upcoming
        events, and anyone can post an event.
      </Typography>
      <img
        src={instEventsScreenshotThree}
        style={phoneScreenshot}
        alt="InstEvents screenshot 3"
      />
      <img
        src={instEventsScreenshotOne}
        style={phoneScreenshot}
        alt="InstEvents screenshot 1"
      />
      <img
        src={instEventsScreenshotTwo}
        style={phoneScreenshot}
        alt="InstEvents screenshot 2"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        View it on{" "}
        <Link color="secondary" href={instEventsGithubLink}>
          GitHub
        </Link>
      </Typography>
      <img
        src={mhacksNathanAndMark}
        style={phoneScreenshot}
        alt="Nathan and Mark MHacks 12"
      />
    </WorkCard>
  );
}
