import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, Card, CardContent, CardHeader } from "@mui/material";
import FullScreenFrame, { useFullScreen } from "../shared/FullScreenFrame.jsx";
import { getCookie, setCookie } from "../shared/util/Cookies.js";
import RobotaxiCity from "./RobotaxiCity.jsx";
import { RobotaxiArt } from "./cardArt.jsx";

const styles = {
  content: {
    containerType: "inline-size",
    padding: 0,
  },
  // Keeps the game's place on the page while it fills the screen: the city, and a line of text below it.
  place: {
    position: "relative",
    marginTop: "4px",
    "--city": "72cqw",
    // Fills the width of a phone.
    "@container (max-width: 520px)": { "--city": "86cqw" },
    // Also fits on a phone held sideways.
    height: "calc(clamp(270px, min(var(--city), 80svh), 600px) + 1.5rem)",
  },
  game: {
    containerType: "inline-size",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  fullScreen: {
    paddingBottom: "12px",
  },
  fullScreenHeader: {
    // Stays clear of the close button.
    margin: "48px 0 4px",
    "@media (max-height: 480px)": { marginTop: "8px", "& .MuiCardHeader-title": { display: "none" } },
  },
};

export default function RobotaxiCard({ isDarkTheme }) {
  const [rides, setRides] = useState(() => Number(getCookie("robotaxi_rides")));
  const [rating, setRating] = useState(() => Number(getCookie("robotaxi_rating")) || 5);
  // How many five-star rides in a row.
  const [streak, setStreak] = useState(() => Number(getCookie("robotaxi_streak")));
  const { fullScreen, onToggle } = useFullScreen();

  useEffect(() => {
    if (rides) {
      setCookie("robotaxi_rides", rides, 1000);
      setCookie("robotaxi_rating", rating, 1000);
      setCookie("robotaxi_streak", streak, 1000);
    }
  }, [rides, rating, streak]);

  // Recent riders count the most, so a bad rating isn't forever.
  const handleRated = (stars) => {
    setRating((current) => current + (stars - current) / 5);
    setStreak((count) => (stars === 5 ? count + 1 : 0));
    if (stars > 1) {
      setRides((count) => count + 1);
    }
  };

  const header = (sx) => (
    <CardHeader
      className="card-header"
      title={<>Tiny Robotaxi Game <RobotaxiArt /></>}
      subheader={
        rides ? `your rating: ★ ${rating.toFixed(1)} · ${rides} ${rides === 1 ? "ride" : "rides"}` : "no rides yet"
      }
      sx={sx}
    />
  );

  return (
    <Card raised id="robotaxi_card" className="large-card">
      {header({ marginTop: "16px" })}
      <CardContent sx={styles.content}>
        <Box sx={styles.place}>
          <FullScreenFrame label="Tiny Robotaxi Game" fullScreen={fullScreen} onToggle={onToggle}>
            <Box sx={[styles.game, fullScreen && styles.fullScreen]}>
              {fullScreen ? header(styles.fullScreenHeader) : null}
              <RobotaxiCity
                isDarkTheme={isDarkTheme}
                fullScreen={fullScreen}
                rides={rides}
                streak={streak}
                onRated={handleRated}
              />
            </Box>
          </FullScreenFrame>
        </Box>
      </CardContent>
    </Card>
  );
}

RobotaxiCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
