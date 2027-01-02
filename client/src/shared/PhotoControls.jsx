import PropTypes from "prop-types";
import { Box, IconButton, Tooltip } from "@mui/material";
import { Pause, PlayArrow } from "@mui/icons-material";

const styles = {
  root: {
    position: "absolute",
    right: 0,
    bottom: 0,
    display: "flex",
    borderTopLeftRadius: "6px",
    color: "common.white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
};

// The pause button in the corner of moving photos. Any other buttons go to its left.
export default function PhotoControls({ playing, onToggle, children }) {
  const label = playing ? "Pause photos" : "Play photos";

  return (
    <Box sx={styles.root}>
      {children}
      <Tooltip title={label} arrow disableTouchListener>
        <IconButton color="inherit" aria-label={label} onClick={onToggle}>
          {playing ? <Pause /> : <PlayArrow />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}

PhotoControls.propTypes = {
  playing: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  children: PropTypes.node,
};
