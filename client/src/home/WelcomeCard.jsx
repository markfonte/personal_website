import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Link,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import LikeButton from "../shared/LikeButton";
import PhotoWall from "../shared/PhotoWall.jsx";
import { homePhotos } from "./homePhotos.js";

const awsLink = `https://aws.amazon.com/`;
const teslaLink = `https://tesla.com`;

// Leaves room for the card's title on a laptop's first screen.
const wallHeight = { xs: "340px", sm: "clamp(300px, 100svh - 450px, 520px)" };

const styles = {
  intro: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    paddingBottom: 0,
  },
  actions: {
    justifyContent: "flex-end",
    padding: "0 4px",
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
            color="secondary"
            href={teslaLink}
            className={teslaColor}
            underline="hover"
          >
            Tesla
          </Link>
          . We build the software technicians use to diagnose and repair Tesla
          vehicles, Robotaxis and Optimus robots. Before that I worked at{" "}
          <span className={justlightColor}>JustLight</span>{" "}
          and{" "}
          <Link
            color="secondary"
            href={awsLink}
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
      <CardActions sx={styles.actions}>
        <LikeButton likeType="card" likeName="welcome_card" />
      </CardActions>
    </Card>
  );
}

WelcomeCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
