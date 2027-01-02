import PropTypes from "prop-types";
import { Box } from "@mui/material";
import { tick, vibrate } from "./util/vibrate.js";

const styles = {
  cover: {
    position: "absolute",
    inset: 0,
    borderRadius: "inherit",
    // A mouse doesn't need it.
    "@media (pointer: fine)": { display: "none" },
    // Checkboxes and radio buttons have a layer like this themselves, which would get the tap instead.
    "label &": { zIndex: 1 },
    "& input": { position: "absolute", visibility: "hidden" },
  },
};

// Pages can't make an iPhone vibrate, but it gives a little tick when a finger flips a switch.
export function SwitchTick({ onClick }) {
  return (
    <Box
      component="label"
      // Safari takes longer to react to a tap on a plain label.
      role="button"
      aria-hidden
      onClick={({ currentTarget }) => {
        onClick?.();
        // The label of a checkbox or radio button doesn't notice this tap by itself.
        currentTarget.parentElement.closest("label")?.control.click();
      }}
      sx={styles.cover}
    >
      {/* Its click would count the same tap again. */}
      <input type="checkbox" switch="" tabIndex={-1} onClick={(event) => event.stopPropagation()} />
    </Box>
  );
}

SwitchTick.propTypes = {
  onClick: PropTypes.func,
};

// Goes inside a button or a label, and makes a tap on it vibrate.
// Links and submit buttons can't have one, because the switch would take their tap.
export default function TapVibration({ pattern }) {
  return <SwitchTick onClick={() => (pattern ? vibrate(pattern) : tick())} />;
}

TapVibration.propTypes = {
  // See `vibrate`. Without one, it's a light tick.
  pattern: PropTypes.arrayOf(PropTypes.number),
};
