import JPMorganScreenshotOne from "../static/screenshots/jpmorgan_screenshot_1.webp";

import { Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const jpmorganLink = `https://www.jpmorganchase.com/`;
const paymentNetLink = `https://m.jpmorgan.com/`;
const reactLink = `https://reactjs.org/`;
const springBootLink = `https://spring.io/projects/spring-boot`;
const reactNativeLink = `https://reactnative.dev/`;
const jqueryLink = `https://jquery.com/`;
const materialUILink = `https://material-ui.com/`;

export default function JPMorganCard() {
  return (
    <WorkCard
      id="jpmorgan_card"
      title="J.P. Morgan Chase"
      subheader="Software Engineering Intern"
      logo="/media/jpmorgan_logo.svg"
      whiteLogoInDarkMode
      logoAlt="J.P. Morgan Chase logo"
      logoSx={{ aspectRatio: "360 / 45", maxWidth: "500px" }}
      dates="June 2019 → August 2019"
      types={["Internship"]}
      skills={["Java", "JavaScript", "Material UI", "React", "React Native"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I worked at{" "}
        <Link color="secondary" href={jpmorganLink}>
          J.P. Morgan Chase
        </Link>{" "}
        in summer 2019 on{" "}
        <Link color="secondary" href={paymentNetLink}>
          PaymentNet® Mobile
        </Link>
        , a mobile webview for corporate cardholders to track their payment
        history, enter receipts, and perform other necessary cardholder
        functions. It was built in{" "}
        <Link color="secondary" href={reactLink}>
          React
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={springBootLink}>
          Java Spring Boot
        </Link>
        , and they asked us to make a proof of concept for a native mobile
        application using{" "}
        <Link color="secondary" href={reactNativeLink}>
          React Native
        </Link>
        .
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        After working in React Native for the first half of the summer, I moved
        my focus to refactoring the React webview. I reshaped much of the codebase
        to remove the dependency on third-party libraries like{" "}
        <Link color="secondary" href={jqueryLink}>
          jQuery
        </Link>
        , and replaced legacy React components with an internal J.P. Morgan
        adaptation of the{" "}
        <Link color="secondary" href={materialUILink}>
          Material-UI
        </Link>{" "}
        library. These components were much more responsive, reusable and
        accessible.
      </Typography>
      <img
        src={JPMorganScreenshotOne}
        style={phoneScreenshot}
        alt="J.P. Morgan screenshot 1"
      />
    </WorkCard>
  );
}
