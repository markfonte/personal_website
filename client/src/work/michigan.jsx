import { Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import wideLogo from "../static/logos/michigan_engineering_logo.webp";
import logo from "../static/logos/university_of_michigan_logo_small.svg";

const universityOfMichiganLink = `https://umich.edu/`;
const miSymptomsLink = `https://cse.engin.umich.edu/stories/students-lead-the-way-on-state-of-michigan-web-application-to-help-curb-the-spread-of-covid-19`;

export const michigan = {
  id: "michigan_card",
  title: "University of Michigan",
  shortTitle: "Michigan",
  role: "Bachelor's in Computer Science\nMinor in Entrepreneurship",
  logo,
  logoPadding: 0,
  logoColor: "#00274C",
  wideLogo,
  years: "2016–20",
  dates: "September 2016 → May 2020",
  summary: (
    <Typography>
      I studied computer science in the College of Engineering at the{" "}
      <Link color="secondary" href={universityOfMichiganLink}>
        University of Michigan
      </Link>
      . In spring 2020, I was the testing team lead for{" "}
      <Link color="secondary" href={miSymptomsLink}>
        MI Symptoms
      </Link>
      , a web app the State of Michigan put out to track the spread of{" "}
      <span style={{ whiteSpace: "nowrap" }}>COVID-19</span>.
      I also sang and beatboxed in{" "}
      <Link color="secondary" component={RouterLink} to="/#gimble_card">
        Gimble
      </Link>
      , an a cappella group.
    </Typography>
  ),
};
