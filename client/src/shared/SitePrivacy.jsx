import { Link } from "@mui/material";
import PrivacyNotes from "./PrivacyNotes.jsx";

const googleLink = "https://policies.google.com/technologies/partner-sites";
const email = "mark@fonte.com";

// Covers the whole main site, so update it when the site starts collecting or loading something new.
export default function SitePrivacy() {
  return (
    <PrivacyNotes
      privacy={
        <>
          These notes cover how this site uses your information. I use Google Analytics to see which pages people open,
          what devices they use and roughly where they are. Here&#39;s{" "}
          <Link color="inherit" href={googleLink} target="_blank" rel="noopener">
            how Google uses that information
          </Link>
          . My server&#39;s logs include your internet address. The Gimble covers and player load from Spotify, and the
          badges in the footer from Shields.io, so they see your internet address too.
        </>
      }
      cookies="This site uses cookies to remember things like dark mode, what you've liked and your score in the
        robotaxi game. Google Analytics, Spotify and Spotify's partners may set their own cookies to gather
        information about your browsing."
      contact={
        <>
          Email me at{" "}
          <Link color="inherit" href={`mailto:${email}`}>
            {email}
          </Link>
          .
        </>
      }
    />
  );
}
