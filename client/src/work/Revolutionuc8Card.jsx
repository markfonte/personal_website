import denialDialLogo from "../static/logos/denial_dial_logo.svg";
import { Box, Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";
import whiteInDarkMode from "../shared/whiteInDarkMode.js";

const denialDialDevpostLink = `https://devpost.com/software/revolution-banking`;
const denialDialGithubLink = `https://github.com/nathan815/denial-dial`;
const twilioLink = `https://www.twilio.com/`;
const expressLink = `https://expressjs.com/`;
const nodeLink = `https://nodejs.org/`;
const mongodbLink = `https://www.mongodb.com/`;

const styles = {
  denialDialLogo: {
    width: "40%",
    height: "auto",
  },
};

export default function RevolutionUC8Card() {
  return (
    <WorkCard
      id="revolutionuc8_card"
      likeName="revolution_uc_card"
      title="Denial Dial"
      subheader="Hackathon Project @ RevolutionUC 8"
      logo="/media/revolutionuc_logo.webp"
      whiteLogoInDarkMode
      logoAlt="RevolutionUC 8 logo"
      logoSx={{ aspectRatio: "1200 / 288", maxWidth: "500px" }}
      dates="March 2020"
      types={["Hackathon"]}
      skills={["Express.js", "JavaScript"]}
    >
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        At RevolutionUC 8, we spent at least the first 12 hours of the
        24-hour hackathon bouncing between a bunch of different ideas. We
        ended up building a &quot;rejection hotline&quot; called{" "}
        <i>Denial Dial</i> using{" "}
        <Link color="secondary" href={twilioLink}>
          Twilio&#39;s APIs.
        </Link>{" "}
        Basically, we set up a{" "}
        <Link color="secondary" href={mongodbLink}>
          MongoDB
        </Link>
        ,{" "}
        <Link color="secondary" href={nodeLink}>
          NodeJS
        </Link>{" "}
        and{" "}
        <Link color="secondary" href={expressLink}>
          Express
        </Link>{" "}
        server such that if anyone called our number we could prank
        them a little bit. The idea was that you could give someone this
        fake phone number if you didn&apos;t want to give them your real
        phone number. Then we would connect two people who were given that
        fake phone number, and had them communicate with each other,
        causing mass confusion!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        Our server also had some cool side features like an automated
        message that played if anyone called the number. It was very
        silly, and we were unable to make as nice of a product as we did
        at other hackathons because we were in such a time crunch after
        pivoting so much!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        There was no user interface, so unfortunately I don&apos;t have
        any screenshots to show.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We did not win any awards with this project, but it was still a
        great experience! We learned a lot from pivoting our idea so
        frequently, and we got to use some cool technologies like MongoDB
        and the Twilio API.
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        View it on{" "}
        <Link color="secondary" href={denialDialDevpostLink}>
          Devpost
        </Link>{" "}
        or{" "}
        <Link color="secondary" href={denialDialGithubLink}>
          GitHub
        </Link>
      </Typography>
      <Box
        component="img"
        src={denialDialLogo}
        sx={[styles.denialDialLogo, whiteInDarkMode]}
        title="Denial Dial logo"
        alt="Denial Dial logo"
      />
    </WorkCard>
  );
}
