import {
  Card,
  CardContent,
  CardHeader,
  Link,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import { Link as RouterLink } from "react-router";
import PhotoWall from "../shared/PhotoWall.jsx";
import { homePhotos } from "./homePhotos.js";

// Leaves room for the card's title on a laptop's first screen.
const wallHeight = { xs: "340px", sm: "clamp(300px, 100svh - 450px, 520px)" };

const styles = {
  intro: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
};

export default function WelcomeCard({ isDarkTheme }) {
  const justlightColor = isDarkTheme
    ? "justlight-color-light"
    : "justlight-color-dark";
  const teslaColor = isDarkTheme ? "tesla-color-light" : "tesla-color-dark";
  const amazonColor = isDarkTheme ? "amazon-color-light" : "amazon-color-dark";

  return (
    <Card raised id="welcome_card" className="large-card">
      <PhotoWall label="Mark's photos" photos={homePhotos} height={wallHeight} />
      <CardContent sx={styles.intro}>
        <CardHeader className="card-header" title="Welcome!" />
        <Typography variant="body1">
          I lead the Toolbox team at{" "}
          <Link
            component={RouterLink}
            to="/#tesla_card"
            className={teslaColor}
            underline="hover"
          >
            Tesla
          </Link>
          . We build the software technicians use to diagnose and repair Tesla
          vehicles, Robotaxis and Optimus robots. Before that I worked at{" "}
          <Link
            component={RouterLink}
            to="/#justlight_card"
            className={justlightColor}
            underline="hover"
          >
            JustLight
          </Link>{" "}
          and{" "}
          <Link
            component={RouterLink}
            to="/#amazon_card"
            className={amazonColor}
            underline="hover"
          >
            Amazon Web Services
          </Link>
          .
        </Typography>
        <Typography variant="body1">
          Outside of work I like reading, writing, teaching, lifting and playing
          basketball.
        </Typography>
      </CardContent>
    </Card>
  );
}

WelcomeCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
