import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Card, CardContent, CardHeader } from "@mui/material";
import { getCookie, setCookie } from "../shared/util/Cookies.js";
import RobotaxiCity from "./RobotaxiCity.jsx";
import { RobotaxiArt } from "./cardArt.jsx";

const styles = {
  content: {
    containerType: "inline-size",
    padding: "0 12px",
  },
};

export default function RobotaxiCard({ isDarkTheme }) {
  const [rides, setRides] = useState(() => Number(getCookie("robotaxi_rides")));
  const [rating, setRating] = useState(() => Number(getCookie("robotaxi_rating")) || 5);
  // How many five-star rides in a row.
  const [streak, setStreak] = useState(() => Number(getCookie("robotaxi_streak")));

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

  return (
    <Card raised id="robotaxi_card" className="large-card">
      <CardHeader
        className="card-header"
        title={<>Tiny Robotaxi Game <RobotaxiArt /></>}
        subheader={
          rides ? `your rating: ★ ${rating.toFixed(1)} · ${rides} ${rides === 1 ? "ride" : "rides"}` : "no rides yet"
        }
        sx={{ marginTop: "16px" }}
      />
      <CardContent sx={styles.content}>
        <RobotaxiCity isDarkTheme={isDarkTheme} rides={rides} streak={streak} onRated={handleRated} />
      </CardContent>
    </Card>
  );
}

RobotaxiCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
