import { Link, Typography } from "@mui/material";
import cover from "../static/screenshots/jpmorgan_cover.webp";
import loginPage from "../static/screenshots/jpmorgan_screenshot_1.webp";
import logo from "../static/logos/jpmorgan_icon.svg";
import { picture } from "./Pictures.jsx";

const jpmorganLink = `https://www.jpmorganchase.com/`;
const paymentNetLink = `https://m.jpmorgan.com/`;
const reactLink = `https://reactjs.org/`;
const springBootLink = `https://spring.io/projects/spring-boot`;
const reactNativeLink = `https://reactnative.dev/`;
const jqueryLink = `https://jquery.com/`;
const materialUILink = `https://material-ui.com/`;

export const jpmorgan = {
  id: "jpmorgan_card",
  title: "J.P. Morgan Chase",
  shortTitle: "J.P. Morgan",
  role: "Software Engineering Intern",
  logo,
  years: "2019",
  dates: "June 2019 → August 2019",
  skills: ["Java", "JavaScript", "Material UI", "React", "React Native"],
  pictures: [picture(loginPage, 1439, 2714, "The login page of PaymentNet Mobile")],
  cover,
  summary: (
    <Typography>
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
      functions.
    </Typography>
  ),
  story: (
    <>
      <Typography>
        It was built in{" "}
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
      <Typography>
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
    </>
  ),
};
