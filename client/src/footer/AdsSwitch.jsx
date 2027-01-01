import { useState } from "react";
import { keyframes } from "@emotion/react";
import {
  Alert,
  Collapse,
  FormControlLabel,
  Snackbar,
  Switch,
} from "@mui/material";
import { getCookie, setCookie } from "../shared/util/Cookies.js";
import { prefersReducedMotion } from "../shared/util/scroll.js";

const loadPoof = () => import("./poof.js");

const swell = keyframes`
  20% { transform: rotate(-3deg) scale(1.05); }
  40% { transform: rotate(4deg) scale(1.12); }
  60% { transform: rotate(-5deg) scale(1.22); }
  80% { transform: rotate(6deg) scale(1.35); }
  100% { transform: scale(1.6); }
`;

const styles = {
  label: {
    margin: "4px",
    color: "text.secondary",
  },
  swelling: { animation: `${swell} 0.6s ease-in forwards` },
  gone: { visibility: "hidden" },
};

// A joke, so each visitor only gets it once. Goes from "off" to "on", "swelling" and "gone".
export default function AdsSwitch() {
  const [step, setStep] = useState(() => (getCookie("ads_joke") === "seen" ? "gone" : "off"));

  const turnOn = () => {
    if (step !== "off") {
      return;
    }
    setStep("on");
    setCookie("ads_joke", "seen", 1000);
    loadPoof();
  };

  const handleClose = (_, reason) => {
    if (reason !== "clickaway") {
      setStep(prefersReducedMotion() ? "gone" : "swelling");
    }
  };

  const handleAnimationEnd = ({ target, currentTarget }) => {
    // The switch has animations of its own.
    if (target !== currentTarget) {
      return;
    }
    const spot = currentTarget.getBoundingClientRect();
    setStep("gone");
    loadPoof().then(({ poof }) => poof(spot));
  };

  return (
    <>
      <Collapse in={step !== "gone"} unmountOnExit>
        <FormControlLabel
          sx={[styles.label, styles[step]]}
          onAnimationEnd={handleAnimationEnd}
          control={
            <Switch
              checked={step !== "off"}
              onChange={turnOn}
              size="small"
              color="secondary"
            />
          }
          label="show advertisements"
          slotProps={{ typography: { variant: "caption" } }}
        />
      </Collapse>
      <Snackbar open={step === "on"} autoHideDuration={4000} onClose={handleClose}>
        <Alert onClose={handleClose} severity="success" variant="filled">
          Just kidding! I don&#39;t have ads. Thanks for the support though 🙂
        </Alert>
      </Snackbar>
    </>
  );
}
