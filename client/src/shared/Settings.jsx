import { useState, useEffect } from "react";
import {
  Card,
  Typography,
  Switch,
  Tooltip,
  CardHeader,
  Box,
} from "@mui/material";

import { getCookie, setCookie } from "./util/Cookies.js";

const styles = {
  flatCard: {
    padding: "12px",
    margin: "8px",
  },
  switchContent: {
    display: "flex",
    flexDirection: "row",
    margin: "8px",
    width: "100%",
    justifyContent: "space-between",
  },
  switchTitle: {
    alignSelf: "center",
  },
  switch: {
    alignSelf: "flex-end",
  },
};

export default function Settings() {
  const [rainbow, setRainbow] = useState(true);

  useEffect(() => {
    if (getCookie("rainbow") === "true") {
      setRainbow(true);
    } else if (getCookie("rainbow") === "false") {
      setRainbow(false);
    } else {
      setRainbow(false);
      setCookie("rainbow", "false", 1000);
    }
  }, []);

  const handleRainbowChange = () => {
    if (!rainbow) {
      setRainbow(true);
      setCookie("rainbow", "true", 1000);
    } else {
      setRainbow(false);
      setCookie("rainbow", "false", 1000);
    }
    window.location.reload();
  };

  return (
    <Card sx={styles.flatCard}>
      <CardHeader className="card-header" title="Settings" />
      <Box sx={styles.switchContent}>
        <Typography sx={styles.switchTitle} variant="subtitle1">
          colorful mode
        </Typography>
        <Tooltip
          placement="right"
          arrow
          title={rainbow ? "turn off 🌈 mode" : "turn on 🌈 mode"}
        >
          <Switch
            checked={rainbow}
            onClick={handleRainbowChange}
            sx={styles.switch}
            color="secondary"
            slotProps={{
              input: { "aria-label": "colorful mode" },
            }}
          />
        </Tooltip>
      </Box>
    </Card>
  );
}
