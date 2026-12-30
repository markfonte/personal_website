import { Link, Typography } from "@mui/material";

import rockyOne from "../static/photos/rocky_1.webp";
import rockyTwo from "../static/photos/rocky_2.webp";

import doggieDoodlesScreenshotOne from "../static/screenshots/doggie_doodles_screenshot_1.webp";
import WorkCard from "./WorkCard.jsx";

const doggieDoodlesWebsiteLink = `https://dopedoggiedoodles.wixsite.com/home`;
const doggieDoodlesRedbubbleLink = `https://www.redbubble.com/people/doggiedoodles`;
const doggieDoodlesEmailLink = `mailto:dopedoggiedoodles@gmail.com`;
const redbubbleLink = `https://www.redbubble.com/people/doggiedoodles/shop`;

const styles = {
  rocky: {
    height: "100%",
    maxHeight: "300px",
    width: "auto",
    marginLeft: "4px",
    marginRight: "4px",
  },
  webScreenshot: {
    width: "100%",
    maxWidth: "400px",
    height: "auto",
  },
};

export default function DoggieDoodlesCard() {
  return (
    <WorkCard
      id="doggie_doodles_card"
      likeName="doggie_doodles_card"
      title="Doggie Doodles"
      subheader="Entrepreneur"
      logo="/media/doggie_doodles_banner.webp"
      logoAlt="Doggie Doodles banner"
      logoSx={{ aspectRatio: "4 / 1" }}
      dates="March 2019 → May 2019"
      types={["Startup", "Class Project"]}
    >
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Started from a class project, this business sold custom
        merchandise using a digital drawing of your animal. We would take
        a picture of pets and turn it into custom digital drawings, then
        upload them to
        <Link color="secondary" href={redbubbleLink}>
          {" "}
          Redbubble{" "}
        </Link>
        and use the custom drawing on all kinds of merchandise - posters,
        mugs, phone cases, pillows and much more.
      </Typography>
      <img src={rockyOne} style={styles.rocky} alt="Rocky #1" />
      <img src={rockyTwo} style={styles.rocky} alt="Rocky #2" />
      <img
        src={doggieDoodlesScreenshotOne}
        style={styles.webScreenshot}
        alt="Doggie Doodles screenshot 1"
      />
      <br />
      <br />
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Send a picture of your animal to
        <Link color="secondary" href={doggieDoodlesEmailLink}>
          {" "}
          dopedoggiedoodles@gmail.com{" "}
        </Link>
        to get started!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        View the
        <Link color="secondary" href={doggieDoodlesWebsiteLink}>
          {" "}
          website{" "}
        </Link>
        or
        <Link color="secondary" href={doggieDoodlesRedbubbleLink}>
          {" "}
          Redbubble
        </Link>
      </Typography>
    </WorkCard>
  );
}
