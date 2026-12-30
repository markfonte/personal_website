import { Link, Typography } from "@mui/material";

import miSymptomsScreenshotOne from "../static/screenshots/mi_symptoms_screenshot_1.webp";
import miSymptomsScreenshotTwo from "../static/screenshots/mi_symptoms_screenshot_2.webp";
import miSymptomsScreenshotThree from "../static/screenshots/mi_symptoms_screenshot_3.webp";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";

const miSymptomsLink = `https://cse.engin.umich.edu/stories/students-lead-the-way-on-state-of-michigan-web-application-to-help-curb-the-spread-of-covid-19`;
const covid19Link = `https://www.cdc.gov/covid/`;
const stateOfMichiganLink = `https://www.michigan.gov/som/`;
const universityOfMichiganLink = `https://umich.edu/`;
const jestLink = `https://jestjs.io/`;
const jmeterLink = `https://jmeter.apache.org/`;
const cypressLink = `https://www.cypress.io/`;

export default function MISymptomsCard() {
  return (
    <WorkCard
      id="mi_symptoms_card"
      title="MI Symptoms"
      subheader="Testing Team Lead"
      logo="/media/mi_symptoms_logo.png"
      whiteLogoInDarkMode
      logoAlt="MI Symptoms logo"
      logoSx={{ aspectRatio: "1", maxWidth: "200px" }}
      dates="April 2020 → May 2020"
      types={["State of Michigan Project"]}
      skills={["Cypress", "Firebase", "Jest", "JMeter"]}
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I was asked to join this project, along with many others from the{" "}
        <Link color="secondary" href={universityOfMichiganLink}>
          University of Michigan
        </Link>
        , in response to the{" "}
        <Link color="secondary" href={covid19Link}>
          COVID-19 pandemic
        </Link>
        .{" "}
        <Link color="secondary" href={miSymptomsLink}>
          MI Symptoms
        </Link>{" "}
        was a web application issued by the{" "}
        <Link color="secondary" href={stateOfMichiganLink}>
          State of Michigan
        </Link>{" "}
        to track the spread of the coronavirus and give residents the resources
        they needed to fight it. It was developed by about 30 computer science
        juniors and seniors, along with a few professors, government workers and
        the university&apos;s IT teams.
      </Typography>
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        As testing team lead, I was responsible for the day-to-day operations of
        the testing team. We built a{" "}
        <Link color="secondary" href={jestLink}>
          Jest
        </Link>{" "}
        test suite for unit testing, a{" "}
        <Link color="secondary" href={cypressLink}>
          Cypress
        </Link>{" "}
        test suite for end-to-end testing and a{" "}
        <Link color="secondary" href={jmeterLink}>
          JMeter
        </Link>{" "}
        test suite for stress testing, and put in place a process for continuously
        smoke testing the application.
      </Typography>
      <img
        src={miSymptomsScreenshotOne}
        style={phoneScreenshot}
        alt="MI Symptoms screenshot 1"
      />
      <img
        src={miSymptomsScreenshotTwo}
        style={phoneScreenshot}
        alt="MI Symptoms screenshot 2"
      />
      <img
        src={miSymptomsScreenshotThree}
        style={phoneScreenshot}
        alt="MI Symptoms screenshot 3"
      />
    </WorkCard>
  );
}
