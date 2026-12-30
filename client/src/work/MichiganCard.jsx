import { Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import WorkCard from "./WorkCard.jsx";

const universityOfMichiganLink = `https://umich.edu/`;

export default function MichiganCard() {
  return (
    <WorkCard
      id="michigan_card"
      title="University of Michigan"
      subheader="Graduated May 2020 · Bachelor's in Computer Science, College of Engineering · Minor in Entrepreneurship"
      logo="/media/university_of_michigan_logo.svg"
      darkModeLogo="/media/university_of_michigan_logo_light.svg"
      logoAlt="University of Michigan banner logo"
      logoSx={{ aspectRatio: "214 / 42.6", maxWidth: "500px" }}
      dates="September 2016 → May 2020"
    >
      <Typography variant="body1" sx={{ marginBottom: "16px" }}>
        I studied computer science at the{" "}
        <Link color="secondary" href={universityOfMichiganLink}>
          University of Michigan
        </Link>
        . Two of the projects on this page, Spotlight and WalkLens, came out of my
        classes there. I also sang and beatboxed in{" "}
        <Link color="secondary" component={RouterLink} to="/home#gimble_card">
          Gimble
        </Link>
        , an a cappella group.
      </Typography>
    </WorkCard>
  );
}
