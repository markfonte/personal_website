import { useState, useEffect, useRef } from "react";
import "../App.css";
import reactLogo from "../static/logos/react_logo.svg";
import universityOfMichiganLogoSmall from "../static/logos/university_of_michigan_logo_small.svg";
import { Typography, Link, Tooltip, Button, Box } from "@mui/material";
import { useLocation } from "react-router";
import { isWeddingPath } from "../wedding/api.js";
import Ornament from "../wedding/Ornament.jsx";
import timestamp from "../CommitTimestamp.js";
import facebookLogo from "../static/logos/facebook_logo.svg";
import stackOverflowLogo from "../static/logos/stack_overflow_logo.svg";
import githubLogoLight from "../static/logos/github_logo_light.svg";
import githubLogoDark from "../static/logos/github_logo_dark.svg";
import linkedinLogo from "../static/logos/linkedin_logo.svg";
import instagramLogo from "../static/logos/instagram_logo.svg";
import youtubeLogo from "../static/logos/youtube_logo.svg";
import spotifyLogo from "../static/logos/spotify_logo.svg";
import xLogoLight from "../static/logos/x_logo_light.svg";
import xLogoDark from "../static/logos/x_logo_dark.svg";
import PropTypes from "prop-types";

const HEARTBEAT_INTERVAL = 30000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const relativeTimeFormat = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});
const RELATIVE_DIVISIONS = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.34524, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

function daysAgo(isoTimestamp) {
  const diffInDays = Math.floor(
    (Date.now() - new Date(isoTimestamp).getTime()) / MS_PER_DAY,
  );
  return `${diffInDays} days ago`;
}

function fromNow(isoTimestamp) {
  let duration = (new Date(isoTimestamp).getTime() - Date.now()) / 1000;
  for (const { amount, unit } of RELATIVE_DIVISIONS) {
    if (Math.abs(duration) < amount) {
      return relativeTimeFormat.format(Math.round(duration), unit);
    }
    duration /= amount;
  }
  return relativeTimeFormat.format(Math.round(duration), "year");
}

const ohio_timestamp = "2026-11-28T12:30:00.000Z";

const facebookLink = `https://www.facebook.com/mark.fonte.397`;
const githubLink = `https://github.com/markfonte`;
const linkedinLink = `https://linkedin.com/in/mark-fonte/`;
const instagramLink = `https://www.instagram.com/mark_fonte21/`;
const youtubeLink = `https://www.youtube.com/channel/UCziCrimzV0XM3qy8BJL_JjQ`;
const websiteGithubLink = `https://github.com/markfonte/personal_website`;
const suggestEditLink = `https://github.com/markfonte/personal_website/issues/new`;
const stackOverflowLink = `https://stackoverflow.com/users/8266770/mark-fonte`;
const commitHistoryLink = `https://github.com/markfonte/personal_website/commits/main`;
const spotifyLink = `https://open.spotify.com/artist/5rVdyxve8VvmsgT3HSWB1a`;
const michiganClockLink = `https://x.com/MichiganClock`;
const xLink = `https://x.com/markfonte`;

const buttons = [
  {
    name: "Facebook",
    logo: facebookLogo,
    link: facebookLink,
  },
  {
    name: "Stack Overflow",
    logo: stackOverflowLogo,
    link: stackOverflowLink,
  },
  {
    name: "Spotify",
    logo: spotifyLogo,
    link: spotifyLink,
  },
  {
    name: "GitHub",
    logo: githubLogoLight,
    logoDark: githubLogoDark,
    link: githubLink,
  },
  {
    name: "LinkedIn",
    logo: linkedinLogo,
    link: linkedinLink,
  },
  {
    name: "Instagram",
    logo: instagramLogo,
    link: instagramLink,
  },
  {
    name: "YouTube",
    logo: youtubeLogo,
    link: youtubeLink,
  },
  {
    name: "X",
    logo: xLogoLight,
    logoDark: xLogoDark,
    link: xLink,
  },
];

const badges = [
  {
    name: "Maintained: yes",
    url: "https://img.shields.io/badge/maintained-yes-brightgreen",
  },
  {
    name: "Uptime",
    url: "https://img.shields.io/uptimerobot/ratio/m783268782-cdf759be1e3aff1f04fa698e",
  },
  {
    name: "Latest release",
    url: "https://img.shields.io/github/release/markfonte/personal_website",
  },
  {
    name: "Release date",
    url: "https://img.shields.io/github/release-date/markfonte/personal_website",
  },
  {
    name: "Commits since latest release",
    url: "https://img.shields.io/github/commits-since/markfonte/personal_website/latest",
  },
];

const styles = {
  reactLogo: {
    animation: `react-logo-spin infinite 1.8s linear`,
    height: "28px",
    width: "28px",
    pointerEvents: "none",
  },
  iconBar: {
    display: "flex",
    flexDirection: "row",
    listStyle: "none",
    margin: "8px",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  footerContainer: {
    display: "flex",
    flexDirection: "column",
    textAlign: "center",
    marginTop: "64px",
    marginBottom: "24px",
    justifyContent: "center",
  },
  logoDefault: {
    margin: "8px",
  },
  button: {
    width: "40px",
    height: "auto",
  },
  badge: {
    margin: "4px",
  },
  weddingFooter: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "32px 0 24px",
  },
};
export default function Footer({ isDarkTheme }) {
  const { pathname } = useLocation();
  const wedding = isWeddingPath(pathname);
  const [apiResponse, setApiResponse] = useState(true);
  const serverCrashed = useRef(false);

  const checkForAPIHeartbeat = () => {
    const apiUrl = import.meta.env.VITE_API_URL + "api_heartbeat";
    fetch(apiUrl, { method: "HEAD" })
      .then((res) => {
        if (res.status === 200) {
          // back online! reload the page
          if (serverCrashed.current) {
            window.location.reload();
          }
          setApiResponse(true);
          serverCrashed.current = false;
        } else {
          setApiResponse(false);
          serverCrashed.current = true;
        }
      })
      .catch((err) => {
        setApiResponse(false);
        serverCrashed.current = true;
        if (err.name === "AbortError" || err.name === "TypeError") {
          return;
        }
        console.error(err);
      });
  };
  useEffect(() => {
    // The wedding footer doesn't show it, and a reload would wipe a half-filled RSVP.
    if (wedding) {
      return undefined;
    }
    const interval = setInterval(() => {
      checkForAPIHeartbeat();
    }, HEARTBEAT_INTERVAL);

    return () => clearInterval(interval);
  }, [wedding]);

  if (wedding) {
    return (
      <footer>
        <Box sx={styles.weddingFooter}>
          <Ornament />
          <Typography variant="caption" component="p" color="textSecondary">
            Made with love by Ellie &amp; Mark
          </Typography>
        </Box>
      </footer>
    );
  }

  return (
    <footer>
      <Box sx={styles.footerContainer}>
        <Box sx={styles.iconBar}>
          {buttons.map((button) => (
            <Tooltip key={button.name} title={`see my ${button.name}`} arrow>
              <Button href={button.link}>
                <img
                  src={
                    !isDarkTheme && button.logoDark
                      ? button.logoDark
                      : button.logo
                  }
                  style={styles.button}
                  alt={`${button.name} button`}
                />
              </Button>
            </Tooltip>
          ))}
        </Box>
        <Box>
          {apiResponse ? (
            <img src={reactLogo} style={styles.reactLogo} alt="React logo" />
          ) : (
            <Typography variant="h6">
              Oops! Looks like my server is down. Some features may be degraded.
              Don&apos;t worry - I&apos;ve been notified! 🔨
            </Typography>
          )}
        </Box>
        <Box sx={{ marginTop: "8px" }}>
          {badges.map((badge) => (
            <img
              src={badge.url}
              style={styles.badge}
              alt={badge.name}
              key={badge.name}
            />
          ))}
        </Box>
        <Typography
          sx={{ margin: "4px" }}
          variant="caption"
          color="textSecondary"
        >
          Ohio State last beat Michigan{" "}
          <Tooltip arrow placement="right" title="">
            <Link color="secondary" href={michiganClockLink}>
              {daysAgo(ohio_timestamp)}
            </Link>
          </Tooltip>
        </Typography>
        <Typography
          sx={{ margin: "4px" }}
          variant="caption"
          color="textSecondary"
        >
          last updated{" "}
          <Tooltip
            arrow
            placement="right"
            title="see most recent commit on GitHub"
          >
            <Link color="secondary" href={commitHistoryLink}>
              {fromNow(timestamp)}
            </Link>
          </Tooltip>
        </Typography>
        <Box sx={{ margin: "4px" }}>
          <Tooltip arrow placement="right" title="view source code on GitHub">
            <Link
              variant="caption"
              color="textSecondary"
              href={websiteGithubLink}
            >
              view source code
            </Link>
          </Tooltip>
        </Box>
        <Box sx={{ margin: "4px" }}>
          <Tooltip arrow placement="right" title="suggest an edit on GitHub">
            <Link
              variant="caption"
              color="textSecondary"
              href={suggestEditLink}
            >
              report issue
            </Link>
          </Tooltip>
        </Box>
        <Box>
          <Tooltip arrow placement="right" title="go blue 🫡">
            <img
              src={universityOfMichiganLogoSmall}
              width="25"
              height="25"
              style={styles.logoDefault}
              alt="University of Michigan logo small"
            />
          </Tooltip>
        </Box>
      </Box>
    </footer>
  );
}

Footer.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
