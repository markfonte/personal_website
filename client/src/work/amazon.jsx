import { Link, Typography } from "@mui/material";
import sellerNotifications from "../static/screenshots/amazon_screenshot_1.webp";
import cover from "../static/screenshots/aws_cover.webp";
import workspacesSettings from "../static/screenshots/aws_screenshot_1.webp";
import workspacesMenu from "../static/screenshots/aws_screenshot_2.webp";
import workspacesBrowser from "../static/screenshots/aws_screenshot_3.webp";
import workspacesDesktop from "../static/screenshots/aws_screenshot_4.webp";
import logo from "../static/logos/amazon_logo.svg";
import Pictures, { picture } from "./Pictures.jsx";

const amazonLink = `https://www.amazon.com/`;
const sellerLink = `https://sell.amazon.com/`;
const awsLink = `https://aws.amazon.com/`;
const workspacesLink = `https://aws.amazon.com/workspaces/`;

const desktop = picture(workspacesDesktop, 421, 296, "The Amazon WorkSpaces logo on a virtual desktop");
const clients = [
  picture(workspacesMenu, 800, 1280, "The menu in the Android app"),
  picture(workspacesBrowser, 1440, 2960, "A virtual desktop in the Android app, with extra keys above the keyboard"),
  picture(workspacesSettings, 800, 1280, "The settings in the Android app"),
];
const notifications = picture(sellerNotifications, 1870, 1007, "A seller's choices of which notifications to get");

export const amazon = {
  id: "amazon_card",
  title: "Amazon & Amazon Web Services",
  shortTitle: "Amazon",
  role: "Software Engineer",
  logo,
  years: "2020–22",
  dates: "July 2020 → February 2022",
  skills: ["AWS", "Android", "C#", "C++", "iOS", "Java", "macOS", "Windows", "Xamarin"],
  pictures: [desktop, ...clients, notifications],
  cover,
  summary: (
    <Typography>
      I joined{" "}
      <Link color="secondary" href={awsLink}>
        AWS
      </Link>{" "}
      as a new graduate in 2020 on the{" "}
      <Link color="secondary" href={workspacesLink}>
        WorkSpaces
      </Link>{" "}
      clients team. WorkSpaces is a virtual desktop, and my team managed the
      client applications for the browser, Windows, macOS, Linux, Android and
      iOS.
    </Typography>
  ),
  story: (
    <>
      <Typography variant="h6" component="h3">
        Amazon Web Services: WorkSpaces clients team
      </Typography>
      <Typography>
        My first project was migrating our native Android codebase to the shared
        C# Xamarin codebase that was used for the Windows, macOS and Linux apps,
        so that we could reuse core components.
      </Typography>
      <Pictures pictures={clients} />
      <Typography>
        I also wrote a C++ library that lets the Windows client pass data
        outside of the virtual machine. For example, Amazon Chime could use it to
        pop out a video call into a separate window on the client computer,
        resulting in a native-like experience and much better performance.
      </Typography>
      <Typography>
        I was the top ticket-resolver during my time on the team, and our
        operations load was considerably lower by the end of it, even though we
        had a smaller headcount. I also mentored four of the engineers who joined
        after me.
      </Typography>
      <Typography variant="h6" component="h3">
        Amazon: Selling Partner Insights &amp; Engagements team
      </Typography>
      <Typography>
        In September 2021 I joined the{" "}
        <Link color="secondary" href={amazonLink}>
          Amazon
        </Link>{" "}
        <Link color="secondary" href={sellerLink}>
          Selling Partner Insights &amp; Engagements
        </Link>{" "}
        team, which managed notifications to sellers on Amazon.com about
        purchases, shipments, performance insights and more. My team handled the
        backend infrastructure and allowed sellers to customize which
        notifications they received.
      </Typography>
      <Typography>
        I made a common pipeline that fed into the pipelines of most of our
        services, so that we could build it once and send package updates to
        each.
      </Typography>
      <Pictures pictures={[notifications]} />
    </>
  ),
};
