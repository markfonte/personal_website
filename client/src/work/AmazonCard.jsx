import { Link, Typography } from "@mui/material";

import amazonScreenshotOne from "../static/screenshots/amazon_screenshot_1.webp";

import awsScreenshotOne from "../static/screenshots/aws_screenshot_1.webp";

import awsScreenshotTwo from "../static/screenshots/aws_screenshot_2.webp";

import awsScreenshotThree from "../static/screenshots/aws_screenshot_3.webp";

import awsScreenshotFour from "../static/screenshots/aws_screenshot_4.webp";
import WorkCard from "./WorkCard.jsx";

const amazonLink = `https://www.amazon.com/`;
const sellerLink = `https://sell.amazon.com/`;
const awsLink = `https://aws.amazon.com/`;
const workspacesLink = `https://aws.amazon.com/workspaces/`;

const styles = {
  mobileScreenshot: {
    marginTop: "12px",
    marginBottom: "12px",
    marginLeft: "4px",
    marginRight: "4px",
    width: "auto",
    height: "100%",
    maxHeight: "400px",
  },
  webScreenshot: {
    height: "auto",
    width: "100%",
    maxWidth: "600px",
    marginBottom: "16px",
  },
};

export default function AmazonCard() {
  return (
    <WorkCard
      id="amazon_card"
      title="Amazon &amp; Amazon Web Services"
      subheader="Software Engineer"
      logo="/media/amazon_logo.svg"
      darkModeLogo="/media/amazon_logo_light.svg"
      logoAlt="Amazon logo"
      logoSx={{ aspectRatio: "1000 / 301", maxWidth: "500px" }}
      dates="July 2020 → February 2022"
      types={["Full-Time"]}
      skills={[
        "AWS",
        "Android",
        "C#",
        "C++",
        "iOS",
        "Java",
        "macOS",
        "Windows",
        "Xamarin",
      ]}
    >
      <Typography variant="h5" gutterBottom>
        Amazon Web Services: WorkSpaces clients team
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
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
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        My first project was migrating our native Android codebase to the shared
        C# Xamarin codebase that was used for the Windows, macOS and Linux apps,
        so that we could reuse core components.
      </Typography>
      <img
        src={awsScreenshotTwo}
        style={styles.mobileScreenshot}
        alt="AWS screenshot 2"
      />
      <img
        src={awsScreenshotThree}
        style={styles.mobileScreenshot}
        alt="AWS screenshot 3"
      />
      <img
        src={awsScreenshotOne}
        style={styles.mobileScreenshot}
        alt="AWS screenshot 1"
      />
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I also wrote a C++ library that lets the Windows client pass data
        outside of the virtual machine. For example, Amazon Chime could use it to
        pop out a video call into a separate window on the client computer,
        resulting in a native-like experience and much better performance.
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I was the top ticket-resolver during my time on the team, and our
        operations load was considerably lower by the end of it, even though we
        had a smaller headcount. I also mentored four of the engineers who joined
        after me.
      </Typography>
      <img
        src={awsScreenshotFour}
        style={styles.webScreenshot}
        alt="AWS screenshot 4"
      />
      <Typography variant="h5" gutterBottom>
        Amazon: Selling Partner Insights &amp; Engagements team
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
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
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I made a common pipeline that fed into the pipelines of most of our
        services, so that we could build it once and send package updates to
        each.
      </Typography>
      <img
        src={amazonScreenshotOne}
        style={styles.webScreenshot}
        alt="Amazon screenshot 1"
      />
    </WorkCard>
  );
}
