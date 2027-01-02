import { Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import iosSignIn from "../static/screenshots/justlight_screenshot_1.webp";
import iosRoutines from "../static/screenshots/justlight_screenshot_2.webp";
import iosQuestions from "../static/screenshots/justlight_screenshot_3.webp";
import iosPosition from "../static/screenshots/justlight_screenshot_4.webp";
import iosCompleted from "../static/screenshots/justlight_screenshot_5.webp";
import iosSiri from "../static/screenshots/justlight_screenshot_6.webp";
import androidSignIn from "../static/screenshots/justlight_screenshot_7.webp";
import androidRoutines from "../static/screenshots/justlight_screenshot_8.webp";
import androidQuestions from "../static/screenshots/justlight_screenshot_9.webp";
import androidPosition from "../static/screenshots/justlight_screenshot_10.webp";
import androidCompleted from "../static/screenshots/justlight_screenshot_11.webp";
import androidSandbox from "../static/screenshots/justlight_screenshot_12.webp";
import adminPortal from "../static/screenshots/justlight_screenshot_13.webp";
import sunflowerDevice from "../static/screenshots/justlight_sunflower.webp";
import logo from "../static/logos/justlight_icon.webp";
import Pictures, { picture } from "./Pictures.jsx";

const sunflower = picture(sunflowerDevice, 762, 1406, "The Sunflower, a red light lamp shaped like a flower");
const android = [
  picture(androidSignIn, 1440, 3200, "Signing in to the Android app"),
  picture(androidRoutines, 1440, 3200, "Searching for a routine in the Android app"),
  picture(androidQuestions, 1440, 3200, "Searching the top questions in the Android app"),
  picture(androidPosition, 1440, 3200, "How to position the Sunflower, in the Android app"),
  picture(androidCompleted, 1440, 3200, "Rating a finished routine in the Android app"),
  picture(androidSandbox, 1440, 3200, "A slider for each kind of light in the Android app"),
];
const ios = [
  picture(iosSignIn, 1125, 2436, "Signing in to the iOS app"),
  picture(iosRoutines, 1125, 2436, "Searching for a routine in the iOS app"),
  picture(iosQuestions, 1125, 2436, "Searching the top questions in the iOS app"),
  picture(iosPosition, 1125, 2436, "How to position the Sunflower, in the iOS app"),
  picture(iosCompleted, 1125, 2436, "Rating a finished routine in the iOS app"),
  picture(iosSiri, 1080, 2340, "A Siri shortcut that starts a routine"),
];
const portal = picture(adminPortal, 3456, 1754, "The list of routines in the admin portal");

export const justlight = {
  id: "justlight_card",
  title: "JustLight",
  role: "Software Engineering Team Lead",
  logo,
  years: "2021–22",
  dates: "February 2021 → October 2022",
  skills: ["Android", "iOS", "Firebase", "JavaScript", "Kotlin", "React", "Swift"],
  pictures: [sunflower, ...android, ...ios, portal],
  coverPosition: "50% 12%",
  summary: (
    <Typography>
      JustLight was a medical device startup developing consumer products in two
      domains: red and infrared light therapy and UV light sanitization. A
      majority of my work was on a product called Sunflower, a red and infrared
      light device designed to help with Alzheimer&#39;s and chronic pain.
    </Typography>
  ),
  story: (
    <>
      <Typography>
        In tandem with our manufacturer and another software engineer, I designed
        the Bluetooth Low Energy protocol between the Sunflower device and its
        apps. My software department managed two consumer products and one internal
        product: the Android app, the iOS app and the React web admin portal.
      </Typography>
      <Typography>
        The Android app was built with Kotlin and took advantage of a majority of
        the Jetpack and Android architecture components.
      </Typography>
      <Pictures pictures={android} />
      <Typography>
        The iOS app was written primarily by two other very talented engineers
        under my management, in Swift and SwiftUI. About 70% of our users were on
        iOS.
      </Typography>
      <Pictures pictures={ios} />
      <Typography>
        The admin portal let the science team at the company update the treatments
        in the apps without a client update. This meant that we had fewer
        regulatory hurdles and a more unified customer experience.
      </Typography>
      <Pictures pictures={[portal]} />
      <Typography>
        I learned a ton at JustLight while tackling new coding challenges and
        designing a software team from scratch. What happened to the company next
        is in my{" "}
        <Link color="secondary" component={RouterLink} to="/#news_eypex">
          Recent News
        </Link>
        .
      </Typography>
    </>
  ),
};
