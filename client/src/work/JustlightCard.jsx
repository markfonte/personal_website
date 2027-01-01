import { Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import justlightScreenshotOne from "../static/screenshots/justlight_screenshot_1.webp";
import justlightScreenshotTwo from "../static/screenshots/justlight_screenshot_2.webp";
import justlightScreenshotThree from "../static/screenshots/justlight_screenshot_3.webp";
import justlightScreenshotFour from "../static/screenshots/justlight_screenshot_4.webp";
import justlightScreenshotFive from "../static/screenshots/justlight_screenshot_5.webp";
import justlightScreenshotSix from "../static/screenshots/justlight_screenshot_6.webp";
import justlightScreenshotSeven from "../static/screenshots/justlight_screenshot_7.webp";
import justlightScreenshotEight from "../static/screenshots/justlight_screenshot_8.webp";
import justlightScreenshotNine from "../static/screenshots/justlight_screenshot_9.webp";
import justlightScreenshotTen from "../static/screenshots/justlight_screenshot_10.webp";
import justlightScreenshotEleven from "../static/screenshots/justlight_screenshot_11.webp";
import justlightScreenshotTwelve from "../static/screenshots/justlight_screenshot_12.webp";
import justlightScreenshotThirteen from "../static/screenshots/justlight_screenshot_13.webp";
import justlightSunflower from "../static/screenshots/justlight_sunflower.webp";
import WorkCard from "./WorkCard.jsx";

const styles = {
  androidScreenshot: {
    marginTop: "12px",
    marginBottom: "12px",
    marginLeft: "4px",
    marginRight: "4px",
    width: "auto",
    height: "100%",
    maxHeight: "340px",
  },
  iosScreenshot: {
    marginTop: "12px",
    marginBottom: "12px",
    marginLeft: "4px",
    marginRight: "4px",
    width: "auto",
    height: "100%",
    maxHeight: "300px",
  },
  webScreenshot: {
    height: "auto",
    width: "100%",
    maxWidth: "700px",
    marginBottom: "16px",
  },
  sunflower: {
    width: "auto",
    height: "100%",
    maxHeight: "240px",
    marginBottom: "16px",
  },
};

export default function JustlightCard() {
  return (
    <WorkCard
      id="justlight_card"
      title="JustLight"
      subheader="Software Engineering Team Lead"
      logo="/media/justlight_logo_dark.png"
      darkModeLogo="/media/justlight_logo_light.png"
      logoAlt="JustLight logo"
      logoSx={{ aspectRatio: "500 / 141", maxWidth: "500px" }}
      dates="February 2021 → October 2022"
      types={["Full-Time", "Startup"]}
      skills={[
        "Android",
        "iOS",
        "Firebase",
        "JavaScript",
        "Kotlin",
        "React",
        "Swift",
      ]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        JustLight was a medical device startup developing consumer products in two
        domains: red and infrared light therapy and UV light sanitization. A
        majority of my work was on a product called Sunflower, a red and infrared
        light device designed to help with Alzheimer&#39;s and chronic pain.
      </Typography>
      <img
        src={justlightSunflower}
        style={styles.sunflower}
        alt="JustLight Sunflower"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        In tandem with our manufacturer and another software engineer, I designed
        the Bluetooth Low Energy protocol between the Sunflower device and its
        apps. My software department managed two consumer products and one internal
        product: the Android app, the iOS app and the React web admin portal.
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        The Android app was built with Kotlin and took advantage of a majority of
        the Jetpack and Android architecture components.
      </Typography>
      <img
        src={justlightScreenshotSeven}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 7"
      />
      <img
        src={justlightScreenshotEight}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 8"
      />
      <img
        src={justlightScreenshotNine}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 9"
      />
      <img
        src={justlightScreenshotTen}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 10"
      />
      <img
        src={justlightScreenshotEleven}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 11"
      />
      <img
        src={justlightScreenshotTwelve}
        style={styles.androidScreenshot}
        alt="JustLight screenshot 12"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        The iOS app was written primarily by two other very talented engineers
        under my management, in Swift and SwiftUI. About 70% of our users were on
        iOS.
      </Typography>
      <img
        src={justlightScreenshotOne}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 1"
      />
      <img
        src={justlightScreenshotTwo}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 2"
      />
      <img
        src={justlightScreenshotThree}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 3"
      />
      <img
        src={justlightScreenshotFour}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 4"
      />
      <img
        src={justlightScreenshotFive}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 5"
      />
      <img
        src={justlightScreenshotSix}
        style={styles.iosScreenshot}
        alt="JustLight screenshot 6"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        The admin portal let the science team at the company update the treatments
        in the apps without a client update. This meant that we had fewer
        regulatory hurdles and a more unified customer experience.
      </Typography>
      <img
        src={justlightScreenshotThirteen}
        style={styles.webScreenshot}
        alt="JustLight screenshot 13"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I learned a ton at JustLight while tackling new coding challenges and
        designing a software team from scratch. What happened to the company next
        is in my{" "}
        <Link color="secondary" component={RouterLink} to="/home#news_eypex">
          Recent News
        </Link>
        .
      </Typography>
    </WorkCard>
  );
}
